# BINA — Development Guide

BINA is an AI-powered construction decision support platform for architectural drawing analysis, quantity takeoff, cost estimation, sustainability analysis, and project tracking.

## Tech Stack

| Component | Technology |
|---|---|
| Frontend | Angular 22, TypeScript, SCSS |
| Backend | Java 21, Spring Boot, Maven |
| Database | MySQL 8.4 |
| Infrastructure | Docker, Docker Compose, Nginx |
| CI/CD | GitHub Actions (CI) |

## Project Structure

```text
BINA/
├── frontend/          # Angular application
├── backend/           # Spring Boot application
├── infrastructure/    # Docker Compose and configuration
├── .github/workflows/ # CI workflows
└── README.md
```

## Getting Started

### Clone the Repository

```bash
git clone https://github.com/alaanasr13/BINA.git
cd BINA
```

Switch to your team's branch:

```bash
git switch frontend
# or
git switch backend
```

### Frontend Development

Requirements: Node.js 24 and npm.

```bash
cd frontend
npm ci
npm start
```

Open **http://localhost:4200**.

Production build:

```bash
npm run build
```

> Windows PowerShell: Use `npm.cmd` instead of `npm` if script execution is restricted.

Docker is not required for frontend-only development.

### Backend Development

The backend team can continue using its existing local Spring Boot and MySQL setup.

Run backend tests from `backend/`:

```bash
mvn clean verify
```

Java 21, Maven, and the project's required test dependencies must be available.

## Docker — Full Stack

To run the complete application, install Docker Desktop and configure `infrastructure/.env` using the environment variables in `infrastructure/.env.example`.

From the repository root:

```bash
docker compose -f infrastructure/compose.yaml up -d --build
```

| Service | Local Address |
|---|---|
| Frontend | http://localhost:4201 |
| Backend | http://localhost:8080 |
| Backend Health | http://localhost:8080/actuator/health |
| MySQL | localhost:3307 |

Check container status:

```bash
docker compose -f infrastructure/compose.yaml ps
```

Stop containers:

```bash
docker compose -f infrastructure/compose.yaml down
```

> Avoid `down -v` unless you intend to delete the local MySQL database volume.

The frontend runs through Nginx in Docker. For daily Angular development and hot reload, use `npm start`.

## Git Workflow

| Branch | Purpose |
|---|---|
| `main` | Stable integrated code |
| `frontend` | Frontend development |
| `backend` | Backend development |
| `devops` | Infrastructure and CI |
| `feature/*` | Individual development tasks |

Developers should create feature branches from their team's branch.

Example for frontend development:

```bash
git switch frontend
git pull origin frontend
git switch -c feature/login-ui
```

After implementing a feature:

```bash
git add .
git commit -m "feat: implement login UI"
git push -u origin feature/login-ui
```

Open a Pull Request targeting your team's branch. After review and successful CI checks, merge the feature.

Team branches are integrated into `main` through separate Pull Requests.

**Do not push directly to `main`.**

## Continuous Integration

GitHub Actions automatically validates code changes.

**Frontend CI** — `.github/workflows/frontend-ci.yml`
- Install dependencies.
- Build Angular application.
- Build frontend Docker image.

**Backend CI** — `.github/workflows/backend-ci.yml`
- Build and test Spring Boot.
- Build backend Docker image.
- Run Docker Compose smoke test.

Ensure relevant CI checks pass before merging Pull Requests.

## Team Guidelines

- Keep frontend code in `frontend/` and backend code in `backend/`.
- Use feature branches and descriptive commit messages.
- Never commit passwords, `.env` files, or secrets.
- Coordinate API changes between frontend and backend teams.
- Coordinate shared infrastructure changes with DevOps.
- Run relevant builds and tests before opening Pull Requests.

## Project Status

- Angular frontend starter configured and tested.
- Spring Boot backend development environment operational.
- MySQL integrated using Docker Compose.
- Full-stack Docker environment verified locally.
- Frontend and backend GitHub Actions CI passing.
- Frontend and backend feature development managed independently.

---

**BINA — AI-Powered Construction Decision Support Platform**