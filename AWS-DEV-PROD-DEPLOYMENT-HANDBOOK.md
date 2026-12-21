# AWS DEV/PROD Deployment Handbook
## Login Application (Angular + Spring Boot + PostgreSQL)

---

### Document purpose
This handbook captures the exact deployment setup implemented for your project, with runtime profile switching for **DEV** and **PROD** on AWS.

---

## Architecture at a glance

| Layer | Component | Runtime |
|---|---|---|
| Frontend | Angular app | Nginx container (`4200 -> 80`) |
| Backend | Spring Boot API | Java container (`8080 -> 8080`) |
| Database | PostgreSQL on AWS RDS | Port `5432` |
| Orchestration | Docker Compose | On EC2 |

---

## 1) Dockerfiles created (with code)

### Backend Dockerfile (`login-backend/Dockerfile`)
```dockerfile
FROM maven:3.9.9-eclipse-temurin-21 AS build
WORKDIR /app

COPY pom.xml .
COPY .mvn .mvn
COPY mvnw .
COPY mvnw.cmd .
COPY src src

RUN mvn -q -DskipTests clean package

FROM eclipse-temurin:21-jre
WORKDIR /app

COPY --from=build /app/target/login-backend-0.0.1-SNAPSHOT.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
```

### Frontend Dockerfile (`login-frontend/Dockerfile`)
```dockerfile
FROM node:22-alpine AS build
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:1.27-alpine
COPY --from=build /app/dist/frontend/browser /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
```

---

## 2) Docker Compose created (with code)

### `docker-compose.yml`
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

---

## 3) Spring profile configuration (`application.properties`)

### Base profile selector (`login-backend/src/main/resources/application.properties`)
```properties
spring.application.name=login-backend
server.port=8080
spring.profiles.active=${SPRING_PROFILES_ACTIVE:dev}
spring.datasource.driver-class-name=org.postgresql.Driver
```

### DEV profile (`application-dev.properties`)
```properties
spring.datasource.url=${SPRING_DATASOURCE_URL:jdbc:postgresql://localhost:5432/login_app_db}
spring.datasource.username=${SPRING_DATASOURCE_USERNAME:postgres}
spring.datasource.password=${SPRING_DATASOURCE_PASSWORD:postgres}

spring.jpa.hibernate.ddl-auto=validate
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
```

### PROD profile (`application-prod.properties`)
```properties
spring.config.import=aws-secretsmanager:${AWS_SECRETS_DB_NAME}
spring.cloud.aws.region.static=${AWS_REGION}

spring.datasource.url=${DB_URL:${SPRING_DATASOURCE_URL:}}
spring.datasource.username=${DB_USERNAME:${SPRING_DATASOURCE_USERNAME:}}
spring.datasource.password=${DB_PASSWORD:${SPRING_DATASOURCE_PASSWORD:}}

spring.jpa.hibernate.ddl-auto=validate
spring.jpa.show-sql=false
spring.jpa.properties.hibernate.format_sql=true
```

---

## 4) Dynamic runtime variables (no hardcoded credentials)

Runtime DB and profile values are injected through environment variables or AWS Secrets Manager:

- `SPRING_PROFILES_ACTIVE` (`dev` or `prod`)
- `AWS_REGION`
- `AWS_SECRETS_DB_NAME`
- `SPRING_DATASOURCE_URL` (fallback)
- `SPRING_DATASOURCE_USERNAME` (fallback)
- `SPRING_DATASOURCE_PASSWORD` (fallback)

**JDBC URL format (required):**
```text
jdbc:postgresql://<rds-endpoint>:5432/<database_name>
```

---

## 5) AWS setup workflow

### 5.1 Create EC2 instance + common security group
1. Launch EC2 (Amazon Linux 2023 or Ubuntu).
2. Attach one shared SG (example: `login-app-sg`).
3. Add inbound rules:
   - `22` from your IP
   - `4200` from allowed client CIDR
   - `8080` from allowed CIDR (if direct API access needed)
4. Install Docker + Docker Compose plugin on EC2.

### 5.2 Create AWS RDS PostgreSQL
1. Create an RDS PostgreSQL instance.
2. Keep RDS in the same VPC as EC2.
3. Attach same SG (or allow `5432` inbound from EC2 SG).
4. Capture endpoint, DB name, username, password.
5. Verify EC2 can reach RDS on `5432`.

---

## 6) Set environment variables on EC2

### PROD
```bash
export SPRING_PROFILES_ACTIVE=prod
export AWS_REGION="<aws-region>"
export AWS_SECRETS_DB_NAME="login-app/prod/db"
```

### DEV
```bash
export SPRING_PROFILES_ACTIVE=dev
export SPRING_DATASOURCE_URL="jdbc:postgresql://<rds-endpoint>:5432/<database_name>"
export SPRING_DATASOURCE_USERNAME="<db_username>"
export SPRING_DATASOURCE_PASSWORD="<db_password>"
```

### AWS Secrets Manager secret value (JSON)
Create the secret named in `AWS_SECRETS_DB_NAME` with JSON keys:
```json
{
  "DB_URL": "jdbc:postgresql://<rds-endpoint>:5432/<database_name>",
  "DB_USERNAME": "<db_username>",
  "DB_PASSWORD": "<db_password>"
}
```

Attach an IAM role to EC2 with read access to that secret (`secretsmanager:GetSecretValue`).

---

## 7) Run deployment with Docker Compose

From `login-application` directory:

```bash
docker compose up --build -d
docker compose ps
docker compose logs -f backend
```

Stop:
```bash
docker compose down
```

---

## 8) Important Docker commands (daily operations)

```bash
# Start/rebuild in background
docker compose up --build -d

# Check running services
docker compose ps

# Follow logs
docker compose logs -f backend
docker compose logs -f frontend

# Restart service
docker compose restart backend

# Rebuild only backend service
docker compose up -d --build backend

# Stop + remove containers/network
docker compose down

# Stop + remove containers + volumes (careful)
docker compose down -v

# List local images
docker images

# Remove dangling/unused images and cache
docker system prune -f
```

---

## 9) Common validation checks

```bash
# Containers healthy/running
docker compose ps

# Backend API reachable
curl http://<ec2-public-ip>:8080/api/home

# Frontend reachable
curl -I http://<ec2-public-ip>:4200
```

---

## 10) Critical production notes

- Never put raw DB credentials in source code.
- Use AWS Secrets Manager for PROD credentials.
- Keep SG rules as narrow as possible.
- Use HTTPS and reverse proxy/load balancer in public production.

---

## 11) Issue already seen and resolved

**Problem:** RDS ARN used as datasource value  
**Why it fails:** PostgreSQL driver expects JDBC URL, not ARN  
**Correct value format:**
```text
jdbc:postgresql://<rds-endpoint>:5432/<database_name>
```

---
---PAGE BREAK---

# Additions - Flyway + AWS Secrets Manager

## 1) Add Flyway dependency and migration script

### Dependency (`login-backend/pom.xml`)
```xml
<dependency>
  <groupId>org.flywaydb</groupId>
  <artifactId>flyway-core</artifactId>
</dependency>
<dependency>
  <groupId>org.flywaydb</groupId>
  <artifactId>flyway-database-postgresql</artifactId>
</dependency>
```

### Script (`login-backend/src/main/resources/db/migration/V1__create_users_table.sql`)
```sql
CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL
);
```

## 2) Create AWS Secrets Manager secret key with DB details

Secret name example:
`login-app/dev/database`

Secret JSON:
```json
{
  "DB_URL": "jdbc:postgresql://<rds-endpoint>:5432/<database_name>",
  "DB_USERNAME": "<db_username>",
  "DB_PASSWORD": "<db_password>"
}
```

## 3) Update/Create IAM role for EC2 and attach inline policy

Attach role to EC2 instance (or create one if missing), then add inline policy with secret ARN:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "secretsmanager:GetSecretValue"
      ],
      "Resource": "arn:aws:secretsmanager:eu-north-1:<account-id>:secret:login-app/dev/database*"
    }
  ]
}
```

## 4) Create `.env.dev` file in project root

```env
SPRING_PROFILES_ACTIVE=dev
AWS_REGION=eu-north-1
AWS_SECRETS_DB_NAME=login-app/dev/database
```

## 5) Add secret key dependency in Spring Boot properties and compose

```properties
spring.config.import=aws-secretsmanager:${AWS_SECRETS_DB_NAME}
spring.cloud.aws.region.static=${AWS_REGION}
```

And `docker-compose.yml` environment:

```yaml
environment:
  SPRING_PROFILES_ACTIVE: ${SPRING_PROFILES_ACTIVE}
  AWS_REGION: ${AWS_REGION}
  AWS_SECRETS_DB_NAME: ${AWS_SECRETS_DB_NAME}
```

## 6) Execute Docker command

```bash
docker compose --env-file .env.dev up -d --build
```
