# Assignment API (FastAPI backend)

Python **FastAPI** service: JWT auth, RBAC, products CRUD, **MySQL** (SQLAlchemy async), **Redis** caching helpers, **OpenTelemetry** + Jaeger exporter.

[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat&logo=fastapi)](https://fastapi.tiangolo.com/)
[![SQLAlchemy](https://img.shields.io/badge/SQLAlchemy-2.0-FC4C02?style=flat)](https://www.sqlalchemy.org/)
[![Alembic](https://img.shields.io/badge/Alembic-migrations-6B4F4F?style=flat)](https://alembic.sqlalchemy.org/)

---

## Prerequisites

- Python **3.11+**
- **MySQL 8.0+** on **`localhost:3306`** (typical local dev) **or** the Docker Compose `mysql` service (see [`../README.md`](../README.md))
- **Redis 7+** on **`localhost:6379`** without a password in the default dev setup, **or** the Compose `redis` service
- Optional: **Jaeger** for traces ([`../README.md`](../README.md) — `docker compose up -d jaeger` or full stack)

Windows install notes for MySQL and Redis, creating the `assignment` database, and aligning `.env` are in [`../LOCAL_SETUP.md`](../LOCAL_SETUP.md).

---

## Setup

1. Create a virtual environment and install dependencies:

   ```bash
   python -m venv .venv
   .venv\Scripts\activate
   pip install -r requirements.txt
   ```

2. Copy `.env.example` to `.env` and configure:
   - **`JWT_SECRET_KEY`** — minimum 32 characters (required).
   - **`DATABASE_URL`** — sync Alembic URL, e.g. local MySQL:

     ```env
     DATABASE_URL=mysql+pymysql://root:Password@localhost:3306/assignment
     ```

     Use the real MySQL user/password and database name (`assignment`) for your machine. For the API **inside** Docker Compose on the compose network, use host **`mysql`** instead of **`localhost`** in the URL.
   - **`REDIS_HOST`** / **`REDIS_PORT`** — for local Redis use `localhost` and `6379`.

3. Ensure the **`assignment`** database exists in MySQL (see [`../LOCAL_SETUP.md`](../LOCAL_SETUP.md)) and run migrations (see below).

4. Start the server:

   ```bash
   python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

   Or:

   ```bash
   python -m app.main
   ```

---

## API documentation (OpenAPI)

FastAPI generates interactive docs automatically:

| URL | Description |
|-----|-------------|
| [http://localhost:8000/docs](http://localhost:8000/docs) | **Swagger UI** |
| [http://localhost:8000/redoc](http://localhost:8000/redoc) | **ReDoc** |
| [http://localhost:8000/openapi.json](http://localhost:8000/openapi.json) | OpenAPI schema |

---

## Database migrations (Alembic)

Migrations live in `alembic/versions/`. The Alembic `env.py` reads `DATABASE_URL` from application settings (must use the **sync** URL form `mysql+pymysql://...`).

**Apply all migrations**

```bash
alembic upgrade head
```

**Create a new migration** (after changing models)

```bash
alembic revision --autogenerate -m "describe change"
alembic upgrade head
```

**Downgrade one revision**

```bash
alembic downgrade -1
```

On startup, `init_db()` also calls SQLAlchemy `create_all` for convenience; **prefer Alembic** for team workflows and production.

---

## Utility scripts

### Admin promotion (`make_admin.py`)

Promote a registered user to admin role:

```bash
python make_admin.py user@example.com
```

This is the recommended method for granting admin privileges instead of manual SQL updates.

### API testing (`test_api.ps1`)

PowerShell script for comprehensive API testing:

```powershell
.\test_api.ps1
```

Tests authentication, product endpoints, pagination, search, and rate limiting. Results are documented in `TEST_RESULTS.md`.

---

## Testing with pytest

Install dev dependencies:

```bash
pip install -r requirements-dev.txt
```

Run tests:

```bash
pytest
```

With coverage:

```bash
pytest --cov=app --cov-report=term-missing
```

**Testing infrastructure setup**: The framework is ready with pytest, pytest-asyncio, httpx, and pytest-cov. Create a `tests/` directory and add test files (e.g. `tests/test_health.py`) following pytest conventions. `requirements-dev.txt` includes **httpx** for calling the ASGI app in tests.

---

## Code structure

| Path | Role |
|------|------|
| `app/main.py` | FastAPI app, lifespan (DB + Redis), exception handlers, routers |
| `app/api/v1/` | Route handlers: `auth.py`, `products.py` |
| `app/api/dependencies.py` | `get_current_user`, `require_admin`, HTTP Bearer |
| `app/services/` | **Use cases**: `AuthService`, `ProductService` |
| `app/repositories/` | **Data access**: `UserRepository`, `ProductRepository` |
| `app/models/` | SQLAlchemy **entities** |
| `app/schemas/` | Pydantic **request/response** models |
| `app/core/` | `config.py`, `database.py`, `security.py` (JWT, passwords) |
| `app/middleware/` | CORS, OpenTelemetry setup |
| `app/utils/cache.py` | Redis async client helpers |
| `make_admin.py` | CLI utility to promote users to admin role |
| `test_api.ps1` | PowerShell script for API endpoint testing |
| `TEST_RESULTS.md` | API test results and findings |

**Dependency direction**: routers → services → repositories → database/cache. Security and RBAC are enforced in dependencies and services, not in repositories alone.

---

## Environment

See `../README.md` (Environment variables) and `.env.example` for full variable list.

---

## Related documentation

- Project overview, Docker Compose, local vs containerized services, API table: [`../README.md`](../README.md)
- Local MySQL/Redis setup (Windows): [`../LOCAL_SETUP.md`](../LOCAL_SETUP.md)
