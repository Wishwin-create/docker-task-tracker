# Task Tracker

A small task tracker built with React, Django REST Framework and PostgreSQL, run entirely with Docker Compose.

## Features

- Create a task (empty or whitespace-only titles are rejected)
- View tasks with their completion status
- Complete / reopen a task
- Delete a task after confirmation
- Data persists in a PostgreSQL named volume

## Prerequisites

- Git
- Docker Desktop (or Docker Engine with the Compose plugin)

Node and Python do not need to be installed on your machine.

## Quick start

```bash
git clone <repo-url>
cd <repo-folder>
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
docker compose up --build
```

Then open:

| Service           | URL                              |
| ----------------- | -------------------------------- |
| Frontend (React)  | http://localhost:5173            |
| API (Django REST) | http://localhost:8000/api/tasks/ |

## Database setup

Migrations are applied automatically each time the backend starts, so a fresh database is initialised on first run. To run them manually:

```bash
docker compose exec backend python manage.py migrate
```

To create a new migration after changing a model:

```bash
docker compose exec backend python manage.py makemigrations
```

## Configuration

Settings come from environment variables defined in `.env`. Copy `.env.example` to `.env` and change the values if you like. The `.env` file is ignored by Git and must never be committed.

## Development

Both services reload automatically when source files change, so no rebuild is needed for ordinary code edits:

- `backend/` is mounted into the backend container and Django's auto-reloader picks up changes.
- `frontend/` is mounted into the frontend container and Vite hot-reloads changes.

Rebuild with `docker compose up --build` only after changing dependencies (`requirements.txt` or `package.json`) or a Dockerfile.

## API

| Method | Endpoint           | Purpose                               |
| ------ | ------------------ | ------------------------------------- |
| GET    | `/api/tasks/`      | List tasks                            |
| POST   | `/api/tasks/`      | Create a task (`{"title": "..."}`)    |
| PATCH  | `/api/tasks/<id>/` | Update a task (`{"completed": true}`) |
| DELETE | `/api/tasks/<id>/` | Delete a task                         |

## Useful commands

```bash
docker compose down        # stop and remove containers (data is kept)
docker compose down -v     # also delete the database volume (data is lost)
docker compose logs backend --tail 50
```

## Design decisions

- **Vite proxy:** the frontend forwards `/api` requests to the backend container, so no CORS configuration is needed.
- **Named volume `pgdata`:** keeps task data across container restarts and removals.
- **Healthcheck:** the backend waits until PostgreSQL is ready before running migrations.
- **Server-side validation:** the API trims the title and rejects empty values, independent of the UI check.

## Limitations

- This is a development setup (Django dev server and Vite dev server), not production infrastructure.
- No authentication or deployment, as the assessment specifies.
- File watching uses polling so reload works on Windows. This uses slightly more CPU.
