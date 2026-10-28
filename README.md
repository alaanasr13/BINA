# Bina — AI-Powered Construction Analysis

Bina is a graduation project that aims to analyze architectural drawings and support construction quantity takeoff, cost estimation, sustainability analysis, and report generation.

## Tech Stack

- **Frontend:** Angular
- **Backend:** Java 21, Spring Boot, Maven
- **Database:** MySQL 8.4
- **AI:** To be determined
- **DevOps:** Docker, Docker Compose, GitHub Actions (planned)

## Project Structure

- `frontend/` — Angular application
- `backend/` — Spring Boot application
- `ai/` — AI analysis services
- `infrastructure/` — Docker and deployment configuration
- `docs/` — Project documentation

## Local Development — MySQL

**Prerequisites:** Docker Desktop and Docker Compose.

1. Clone the repository.
2. Create `infrastructure/.env` from `infrastructure/.env.example`.
3. Replace the example passwords with your own local passwords.
4. Start MySQL from the repository root:

```bash
docker compose -f infrastructure/compose.yaml up -d
```

5. Check the container status:

```bash
docker compose -f infrastructure/compose.yaml ps
```

### Database Connection

- Host: `localhost`
- Port: `3307`
- Database: `bina_db`
- Username: `bina_user`
- Password: The value of `MYSQL_PASSWORD` in your local `.env`

## Backend — Local Testing

The backend currently includes a temporary test endpoint:

`GET http://localhost:8080/api/hello`

To run it locally, make sure Java 21 and Maven are available and MySQL is running.

Set the `DB_PASSWORD` environment variable to the same local value used for `MYSQL_PASSWORD`, then run from the `backend/` directory:

```bash
mvn spring-boot:run
```

## Project Status

- MySQL Docker environment — Configured and tested
- Spring Boot local API — Tested
- Backend Dockerization — Pending
- Angular integration — Pending
- CI/CD — Pending
- Cloud deployment — Pending

## Security

Never commit real passwords, `.env` files, or other secrets to GitHub.