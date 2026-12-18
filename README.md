# Login Application (Angular + Spring Boot + PostgreSQL)

## Project Structure

```text
login-application/
├── login-frontend/   # Angular application
├── login-backend/    # Spring Boot application
└── README.md
```

## Backend Profiles (DEV/PROD)

The backend is split into:
- `application.properties` (common)
- `application-dev.properties` (development)
- `application-prod.properties` (production)

Active profile:

```properties
spring.profiles.active=${SPRING_PROFILES_ACTIVE:dev}
```

## DEV Run

```powershell
$env:SPRING_PROFILES_ACTIVE="dev"
$env:SPRING_DATASOURCE_URL="jdbc:postgresql://localhost:5432/login_app_db"
$env:SPRING_DATASOURCE_USERNAME="postgres"
$env:SPRING_DATASOURCE_PASSWORD="postgres"
```

```bash
cd login-backend
mvn clean package -DskipTests
mvn spring-boot:run
```

## PROD Run with AWS Secrets Manager

Set runtime vars:

```powershell
$env:SPRING_PROFILES_ACTIVE="prod"
$env:AWS_REGION="<aws-region>"
$env:AWS_SECRETS_DB_NAME="login-app/prod/db"
```

Secret JSON format (`AWS_SECRETS_DB_NAME`):

```json
{
  "DB_URL": "jdbc:postgresql://<rds-endpoint>:5432/<database_name>",
  "DB_USERNAME": "<db_username>",
  "DB_PASSWORD": "<db_password>"
}
```

> Important: `DB_URL` must be a JDBC URL, not an RDS ARN.

## Docker Compose

```bash
cd login-application
docker compose up --build -d
docker compose ps
docker compose logs -f backend
```

Stop:

```bash
docker compose down
```
