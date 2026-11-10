# BINA — Development Guide

BINA is an AI-powered construction technology platform for architectural drawing analysis, quantity takeoff, cost estimation, sustainability analysis, and project tracking.

## Tech Stack

- **Backend:** Java 21, Spring Boot, Maven
- **Database:** MySQL 8.4
- **Frontend:** Angular
- **Infrastructure:** Docker, Docker Compose
- **CI:** GitHub Actions

## Getting Started

### 1. Prerequisites

Install Git and Docker Desktop. Java 21 and Maven are only required if you want to run Spring Boot outside Docker.

### 2. Clone the Repository

Clone using the repository URL from GitHub:

```bash
git clone <repository-url>
cd BINA
git switch backend
```

### 3. Configure Environment Variables

Create your local environment file from the template.

**Windows PowerShell:**

```powershell
Copy-Item infrastructure/.env.example infrastructure/.env
```

**Linux / macOS:**

```bash
cp infrastructure/.env.example infrastructure/.env
```

Edit `infrastructure/.env` and configure:

```dotenv
MYSQL_ROOT_PASSWORD=your_local_root_password
MYSQL_DATABASE=bina_db
MYSQL_USER=bina_user
MYSQL_PASSWORD=your_local_database_password
JWT_SECRET=a_random_secret_of_at_least_32_characters
```

Generate a JWT secret with `openssl rand -base64 48` (or PowerShell 7: `[Convert]::ToBase64String([Security.Cryptography.RandomNumberGenerator]::GetBytes(48))`).

Do not commit `.env` files or credentials to GitHub.

### 4. Start Backend and Database

Make sure Docker Desktop is running.

From the repository root:

```bash
docker compose -f infrastructure/compose.yaml up -d --build
```

Check the containers:

```bash
docker compose -f infrastructure/compose.yaml ps
```

Verify the backend at:

`http://localhost:8080/api/hello`

Expected response:

```text
Bina Backend is running!
```

Local ports: Backend `8080`, MySQL `3307`.

### 5. Run Backend Locally (Optional)

Start only the database:

```bash
docker compose -f infrastructure/compose.yaml up -d mysql
```

Then, in PowerShell:

```powershell
cd backend
$env:DB_PASSWORD = Read-Host "Enter MySQL password" -MaskInput
$env:JWT_SECRET = Read-Host "Enter JWT secret" -MaskInput
mvn spring-boot:run
```

The password must match `MYSQL_PASSWORD` in `infrastructure/.env`.

Do not run the Docker backend and local Spring Boot simultaneously on port `8080`.

### 6. Run Tests

With MySQL running and `DB_PASSWORD` configured:

```bash
mvn clean verify
```

Run the command from the `backend` directory.

GitHub Actions runs the backend tests automatically using a temporary MySQL database.

### 7. Useful Docker Commands

View backend logs:

```bash
docker compose -f infrastructure/compose.yaml logs -f backend
```

Stop containers:

```bash
docker compose -f infrastructure/compose.yaml down
```

Do not use `down -v` unless you intend to delete the local MySQL database volume.

## Git Workflow

We use the following branch structure:

```text
main
 └── backend
      ├── feature/login
      └── feature/project-api
```

Each backend developer should use a separate feature branch.

### Start a Feature

```bash
git switch backend
git pull origin backend
git switch -c feature/login
```

Replace `feature/login` with the name of your assigned feature.

### Push Your Work

```bash
git add .
git commit -m "feat: implement login API"
git push -u origin feature/login
```

### Pull Request Process

1. Open a Pull Request from your feature branch to `backend`.
2. Wait for the GitHub Actions CI checks.
3. Review the code and merge after approval.
4. Merge `backend` into `main` through a separate Pull Request when ready.

**Never push directly to `main`.**

Branch protection is not currently enforced on this private repository, so all developers must follow this workflow.

## Continuous Integration

The backend workflow is located at `.github/workflows/backend-ci.yml`.

It runs Maven build and tests automatically on:

- Backend-related pushes to `backend` or `main`.
- Pull Requests targeting `backend` or `main`.

## Team Guidelines

- Keep backend code in `backend/`.
- Never commit passwords or `.env` files.
- Use descriptive commit messages.
- Keep each Pull Request focused on one feature.
- Run tests before submitting a Pull Request.
- Coordinate changes to shared configuration files.

## Current Status

- Spring Boot development environment configured.
- MySQL Docker container running successfully.
- Backend Docker image built and tested.
- Docker Compose integration verified.
- GitHub Actions CI passing.
- Business APIs are pending backend team implementation.