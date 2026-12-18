# AWS DEV/PROD Deployment Handbook
## Login Application

## What is implemented
1. Dockerfiles for backend and frontend
2. Docker Compose orchestration
3. Spring profile split (`dev` / `prod`)
4. Runtime-driven DB config
5. PROD secrets from AWS Secrets Manager

## Backend profile files

### `application.properties`
```properties
spring.application.name=login-backend
server.port=8080
spring.profiles.active=${SPRING_PROFILES_ACTIVE:dev}
spring.datasource.driver-class-name=org.postgresql.Driver
```

### `application-dev.properties`
```properties
spring.datasource.url=${SPRING_DATASOURCE_URL:jdbc:postgresql://localhost:5432/login_app_db}
spring.datasource.username=${SPRING_DATASOURCE_USERNAME:postgres}
spring.datasource.password=${SPRING_DATASOURCE_PASSWORD:postgres}

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
```

### `application-prod.properties`
```properties
spring.config.import=optional:aws-secretsmanager:${AWS_SECRETS_DB_NAME}

spring.datasource.url=${DB_URL:${SPRING_DATASOURCE_URL:}}
spring.datasource.username=${DB_USERNAME:${SPRING_DATASOURCE_USERNAME:}}
spring.datasource.password=${DB_PASSWORD:${SPRING_DATASOURCE_PASSWORD:}}

spring.jpa.hibernate.ddl-auto=validate
spring.jpa.show-sql=false
spring.jpa.properties.hibernate.format_sql=true
```

## Docker Compose

```yaml
services:
  backend:
    build:
      context: ./login-backend
    container_name: login-backend
    environment:
      SPRING_PROFILES_ACTIVE: ${SPRING_PROFILES_ACTIVE}
      AWS_REGION: ${AWS_REGION}
      AWS_SECRETS_DB_NAME: ${AWS_SECRETS_DB_NAME}
      SPRING_DATASOURCE_URL: ${SPRING_DATASOURCE_URL}
      SPRING_DATASOURCE_USERNAME: ${SPRING_DATASOURCE_USERNAME}
      SPRING_DATASOURCE_PASSWORD: ${SPRING_DATASOURCE_PASSWORD}
    ports:
      - "8080:8080"

  frontend:
    build:
      context: ./login-frontend
    container_name: login-frontend
    depends_on:
      - backend
    ports:
      - "4200:80"
```

## AWS Secrets Manager setup (PROD)

Set on EC2:

```bash
export SPRING_PROFILES_ACTIVE=prod
export AWS_REGION="<aws-region>"
export AWS_SECRETS_DB_NAME="login-app/prod/db"
```

Create secret `login-app/prod/db` with JSON:

```json
{
  "DB_URL": "jdbc:postgresql://<rds-endpoint>:5432/<database_name>",
  "DB_USERNAME": "<db_username>",
  "DB_PASSWORD": "<db_password>"
}
```

IAM for EC2 instance role must allow:
- `secretsmanager:GetSecretValue` for this secret ARN

## Deploy commands

```bash
docker compose up --build -d
docker compose ps
docker compose logs -f backend
docker compose down
```

## Important note

Do not use RDS ARN as datasource URL.  
Use JDBC format only:

```text
jdbc:postgresql://<rds-endpoint>:5432/<database_name>
```
