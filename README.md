# Login Application (Angular + Spring Boot + PostgreSQL)

## Project Structure

```text
login-application/
├── login-frontend/   # Angular application
├── login-backend/    # Spring Boot application
└── README.md
```

## Prerequisites

- Java 21
- Maven 3.9+
- Node.js 20+ (or latest stable)
- npm
- PostgreSQL 14+ (or compatible)

## PostgreSQL Database Setup

1. Create database:

```sql
CREATE DATABASE login_app_db;
```

2. Ensure PostgreSQL user credentials exist (default in this project):
   - username: `postgres`
   - password: `postgres`

3. Use backend profile-specific config files:

```properties
# login-backend/src/main/resources/application-dev.properties
spring.datasource.url=jdbc:postgresql://localhost:5432/login_app_db
spring.datasource.username=postgres
spring.datasource.password=${SPRING_DATASOURCE_PASSWORD:postgres}
```

4. Set active profile and password:

```powershell
$env:SPRING_PROFILES_ACTIVE="dev"
$env:SPRING_DATASOURCE_PASSWORD="postgres"
```

If `SPRING_PROFILES_ACTIVE` is not set, backend defaults to `dev`.

For production, use `SPRING_PROFILES_ACTIVE=prod` and provide `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, and `SPRING_DATASOURCE_PASSWORD`.

The backend auto-inserts sample user `admin/admin123` if it does not exist.

## Backend Execution (Spring Boot)

```bash
cd login-backend
mvn clean package -DskipTests
mvn spring-boot:run
```

Backend runs at: `http://localhost:8080`

## Frontend Execution (Angular)

```bash
cd login-frontend
npm install
npm run build
npm start
```

Frontend runs at: `http://localhost:4200`

> The frontend uses `/api` relative URLs. In local development, Angular proxy (`proxy.conf.json`) forwards `/api` to `http://localhost:8080`.

## Docker Execution (Using AWS RDS)

Run frontend + backend containers (database stays on AWS RDS):

1. Set environment variables before starting compose:

```powershell
$env:SPRING_PROFILES_ACTIVE="prod"
$env:SPRING_DATASOURCE_URL="jdbc:postgresql://<rds-endpoint>:5432/<database-name>"
$env:SPRING_DATASOURCE_USERNAME="<rds-username>"
$env:SPRING_DATASOURCE_PASSWORD="<rds-password>"
```

2. Start containers:

```bash
cd login-application
docker compose up --build
```

Endpoints:

- Frontend: `http://localhost:4200`
- Backend API: `http://localhost:8080/api`

Stop containers:

```bash
docker compose down
```

## Sample Login Credentials

- Username: `admin`
- Password: `admin123`

## REST API Documentation

### 1) Login

- **URL:** `POST /api/auth/login`
- **Request Body:**

```json
{
  "username": "admin",
  "password": "admin123"
}
```

- **Success Response (200):**

```json
{
  "message": "Login successful"
}
```

- **Invalid Credentials (401):**

```json
{
  "timestamp": "2026-01-01T10:00:00Z",
  "status": 401,
  "error": "Invalid username or password"
}
```

### 2) Home Message

- **URL:** `GET /api/home`
- **Success Response (200):**

```json
{
  "message": "Hello! Welcome to the application."
}
```

### 3) Logout

- **URL:** `POST /api/auth/logout`
- **Success Response (200):**

```json
{
  "message": "Logout successful"
}
```

## Application Flow

1. Open Angular app: `/login` page loads.
2. Submit username/password from login form.
3. Angular calls `POST /api/auth/login`.
4. Spring Boot validates credentials from PostgreSQL.
5. On success, Angular navigates to `/home`.
6. Home page calls `GET /api/home` and displays welcome message.
7. Clicking Logout calls `POST /api/auth/logout`, clears client login state, and redirects to `/login`.
8. Route guard blocks `/home` when user is not logged in.
