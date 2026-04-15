# Backend Intern Assignment

[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat&logo=fastapi)](https://fastapi.tiangolo.com/)
[![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=flat&logo=python&logoColor=white)](https://www.python.org/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?style=flat&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![Redis](https://img.shields.io/badge/Redis-7-DC382D?style=flat&logo=redis&logoColor=white)](https://redis.io/)
[![OpenTelemetry](https://img.shields.io/badge/OpenTelemetry-000000?style=flat&logo=opentelemetry&logoColor=white)](https://opentelemetry.io/)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white)](https://vitejs.dev/)

Full-stack intern assignment: a **FastAPI** backend with **JWT authentication**, **role-based access control (RBAC)**, **products CRUD**, **MySQL** persistence, **Redis** caching, and **OpenTelemetry** tracing (Jaeger-compatible exporter). The backend follows **Clean Architecture**â€“style layering (API â†’ services â†’ repositories â†’ infrastructure).

The repository contains a fully implemented **backend** under `backend/` and a **React + Vite** frontend under `frontend/` with complete authentication, protected routes, and products management UI.

---

## Table of contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Local Development Setup](#local-development-setup)
- [Quick start (Docker Compose)](#quick-start-docker-compose)
- [API reference](#api-reference)
- [User roles](#user-roles)
- [Development setup](#development-setup)
- [Testing](#testing)
- [Environment variables](#environment-variables)
- [Project structure](#project-structure)
- [Security best practices](#security-best-practices)
- [Scalability considerations](#scalability-considerations)
- [Future enhancements](#future-enhancements)
- [Troubleshooting](#troubleshooting)

---

## Features

- **Authentication**: Register and login; JWT bearer tokens (HS256).
- **RBAC**: `user` vs `admin`; product mutations restricted to admins.
- **Products**: Paginated list with optional filters; CRUD with validation (Pydantic).
- **Data**: MySQL via SQLAlchemy 2.x async; Alembic migrations.
- **Caching**: Redis client for product cache keys and invalidation on writes.
- **Observability**: OpenTelemetry FastAPI instrumentation and Jaeger exporter (configurable).
- **Ops-friendly**: Health endpoints (`/`, `/health`), CORS configuration, Docker Compose for MySQL/Redis/Jaeger.

---

## Tech stack

| Area | Technologies |
|------|----------------|
| **Backend** | FastAPI, Uvicorn, Pydantic v2, SQLAlchemy 2 (async), Alembic |
| **Database** | MySQL 8 |
| **Cache** | Redis 7 |
| **Auth** | JWT (`python-jose`), bcrypt password hashing (`passlib`) |
| **Observability** | OpenTelemetry API/SDK, FastAPI instrumentation, Jaeger exporter |
| **Frontend** | React 18, Vite, React Router, Axios, Tailwind CSS |

---

## Architecture

The backend separates **HTTP adapters**, **application logic**, and **persistence/caching** so business rules stay testable and dependencies point inward (Clean Architecture / hexagonal style).

```mermaid
flowchart TB
    subgraph presentation [Presentation / API]
        Routes["api/v1 routers\n(auth, products)"]
        Deps["dependencies.py\nJWT + RBAC"]
    end
    subgraph application [Application]
        Svc["services/\nAuthService, ProductService"]
    end
    subgraph domain [Domain]
        Models["models/\nUser, Product"]
        Schemas["schemas/\nPydantic DTOs"]
    end
    subgraph infrastructure [Infrastructure]
        Repo["repositories/"]
        DB["MySQL"]
        Redis["Redis cache"]
    end
    Routes --> Deps
    Routes --> Svc
    Svc --> Models
    Svc --> Repo
    Repo --> DB
    Svc --> Redis
```

**Request path (simplified)**

```mermaid
sequenceDiagram
    participant Client
    participant API as FastAPI router
    participant Svc as Service
    participant Repo as Repository
    participant DB as MySQL
    participant Cache as Redis
    Client->>API: HTTP + Bearer JWT
    API->>Svc: business operation
    Svc->>Cache: read / invalidate
    Svc->>Repo: queries / commands
    Repo->>DB: SQL
    API-->>Client: JSON response
```

---

## Local Development Setup

Use this path when **MySQL 8.0+** and **Redis 7+** run on your machine (not in Docker). Step-by-step install notes for Windows are in [`LOCAL_SETUP.md`](LOCAL_SETUP.md).

### Prerequisites

- **MySQL 8.0+** listening on `localhost:3306`
- **Redis 7+** listening on `localhost:6379` (no password in the default dev setup)
- **Python 3.11+** for the API; **Node.js 20+** for the Vite frontend (optional if you only run the API)

### Database and user

Create the application database (name **`assignment`**) and ensure the connection string in `.env` matches your MySQL user and password. Example using the `mysql` client as root:

```sql
CREATE DATABASE IF NOT EXISTS assignment CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- If you use root with password `Password` (example from .env.example), no extra user is required.
```

### Environment variables

1. From `Assignment/`, copy `backend/.env.example` to `backend/.env`.
2. Set **`JWT_SECRET_KEY`** (â‰¥ 32 characters).
3. Point **`DATABASE_URL`** at local MySQL, for example:

   ```env
   DATABASE_URL=mysql+pymysql://root:Password@localhost:3306/assignment
   ```

4. Set **`REDIS_HOST=localhost`** and **`REDIS_PORT=6379`** (defaults in `.env.example`).
5. Optional: copy `Assignment/.env.example` to `Assignment/.env` if you use Compose for **Jaeger only** or for reference; align `OTEL_EXPORTER_OTLP_ENDPOINT` with where Jaeger runs (`http://localhost:6831` when Jaeger is on the host).

### Migrations and run

From `Assignment/backend/`:

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
alembic upgrade head
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Frontend (from `Assignment/frontend/`): `npm install`, copy `.env.example` to `.env`, then `npm run dev`. See [`frontend/README.md`](frontend/README.md).

---

## Quick start (Docker Compose)

**Alternative:** run MySQL, Redis, Jaeger, backend, and frontend in containers. Use **either** local services (section above) **or** Compose for databasesâ€”do not require both unless you intentionally run duplicates on the same ports.

1. **Start infrastructure and app** from the `Assignment/` directory:

   ```bash
   docker compose up -d --build
   ```

   For **tracing only** while using local MySQL/Redis: `docker compose up -d jaeger` (UI at [http://localhost:16686](http://localhost:16686)).

2. **Configure for hybrid dev** (API on host, DB in Docker): copy `backend/.env.example` to `backend/.env`, set `JWT_SECRET_KEY` (â‰¥ 32 characters), and point `DATABASE_URL` at the published MySQL port, for example:

   ```env
   DATABASE_URL=mysql+pymysql://root:YOUR_MYSQL_PASSWORD@localhost:3306/assignment
   REDIS_HOST=localhost
   OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:6831
   ```

   Match `YOUR_MYSQL_PASSWORD` to `MYSQL_ROOT_PASSWORD` in `Assignment/.env` when using the Compose `mysql` service.

3. **Install Python dependencies and run migrations** (from `backend/`) if you run the API on the host:

   ```bash
   python -m venv .venv
   .venv\Scripts\activate
   pip install -r requirements.txt
   alembic upgrade head
   ```

4. **Run the API on the host** (if not using the `backend` service):

   ```bash
   python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

5. Open **interactive docs**: [http://localhost:8000/docs](http://localhost:8000/docs) (Swagger UI).

The Jaeger **UI** is at [http://localhost:16686](http://localhost:16686) when Jaeger is running. The appâ€™s Jaeger exporter uses the **agent** host/port derived from `OTEL_EXPORTER_OTLP_ENDPOINT` (see [Environment variables](#environment-variables)).

---

## API reference

Base path: `/api/v1`. Authenticated routes expect:

```http
Authorization: Bearer <access_token>
```

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/` | No | App name, version, status |
| `GET` | `/health` | No | Health / DB / cache checks |
| `POST` | `/api/v1/auth/register` | No | Register user (`user` role); returns JWT |
| `POST` | `/api/v1/auth/login` | No | Login; returns JWT |
| `GET` | `/api/v1/auth/me` | **Bearer JWT** | Current user profile |
| `GET` | `/api/v1/products` | **Bearer JWT** | Paginated products (`page`, `limit`, `status`, `search`) |
| `GET` | `/api/v1/products/{id}` | **Bearer JWT** | Product by ID |
| `POST` | `/api/v1/products` | **Bearer JWT + admin** | Create product |
| `PUT` | `/api/v1/products/{id}` | **Bearer JWT + admin** | Update product |
| `DELETE` | `/api/v1/products/{id}` | **Bearer JWT + admin** | Delete product |

OpenAPI JSON: [http://localhost:8000/openapi.json](http://localhost:8000/openapi.json).

---

## User roles

| Role | Capabilities |
|------|----------------|
| **user** | Register/login; list and view products; `GET /auth/me`. |
| **admin** | Everything **user** can do, plus **create / update / delete** products. |

Registration always creates a **user** account. To grant **admin**, use one of these methods:

**Option 1: CLI utility (recommended)**

```bash
cd backend
python make_admin.py user@example.com
```

**Option 2: Direct SQL**

```sql
UPDATE users SET role = 'admin' WHERE email = 'user@example.com';
```

There is no public "promote to admin" API by design for security reasons.

---

## Development setup

### Local (Python on host + local MySQL/Redis)

1. Python **3.11+** recommended.
2. MySQL **8.0+** and Redis **7+** on `localhost` (see [Local Development Setup](#local-development-setup) and [`LOCAL_SETUP.md`](LOCAL_SETUP.md)), **or** `docker compose up -d` only for the pieces you need (e.g. Jaeger).
3. `backend/.env` with `DATABASE_URL` (e.g. `mysql+pymysql://root:...@localhost:3306/assignment`), `JWT_SECRET_KEY`, `REDIS_HOST=localhost`, and OTEL settings.
4. `pip install -r requirements.txt` and `pip install -r requirements-dev.txt` for tooling.
5. `alembic upgrade head` after schema changes.

### Full Docker (optional)

The repo includes a `docker-compose.yml` that can run MySQL, Redis, Jaeger, backend, and frontend. You can still use **local** databases and skip the `mysql` / `redis` services if ports and `.env` point at your host. Keep **secrets** out of images; use env files or a secrets manager in production.

---

## Testing

Dev dependencies include **pytest**, **pytest-asyncio**, **httpx**, and **pytest-cov**.

```bash
cd backend
.venv\Scripts\activate
pip install -r requirements.txt -r requirements-dev.txt
pytest
```

With coverage:

```bash
pytest --cov=app --cov-report=term-missing
```

**Testing infrastructure setup**: The testing framework is ready with pytest, pytest-asyncio, httpx, and pytest-cov installed. Create a `backend/tests/` directory and add test files following pytest conventions. Use `httpx.AsyncClient` with FastAPI's `TestClient` / `AsyncClient` patterns for API tests.

**API testing utility**: A PowerShell script (`backend/test_api.ps1`) is available for manual API testing. Run it to test authentication, product endpoints, and rate limiting. See [`backend/TEST_RESULTS.md`](backend/TEST_RESULTS.md) for test results.

---

## Environment variables

Defined in `app/core/config.py` and `backend/.env.example`.

| Variable | Purpose |
|----------|---------|
| `APP_NAME` | API title in OpenAPI |
| `DEBUG` | Verbose logging; more error detail when `True` |
| `ENV` | Environment label (e.g. `development`, `production`) |
| `HOST` / `PORT` | Bind address for Uvicorn |
| `DATABASE_URL` | Sync URL for Alembic (`mysql+pymysql://...`); runtime converts to `mysql+aiomysql` for async SQLAlchemy |
| `DB_POOL_SIZE` / `DB_MAX_OVERFLOW` / `DB_ECHO` | Connection pool and SQL echo |
| `JWT_SECRET_KEY` | **Required**; min 32 chars; signs JWTs |
| `JWT_ALGORITHM` | Default `HS256` |
| `JWT_EXPIRATION_MINUTES` | Access token lifetime |
| `REDIS_HOST` / `REDIS_PORT` / `REDIS_PASSWORD` / `REDIS_DB` | Redis connection |
| `CACHE_TTL` | Default TTL (seconds) for cache helpers |
| `CORS_ORIGINS` | JSON array or comma-separated list of allowed origins |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | Parsed for Jaeger **agent** host/port in current setup (e.g. `http://localhost:6831`) |
| `OTEL_SERVICE_NAME` | Service name in traces |
| `OTEL_ENABLED` | Disable telemetry when `False` |
| `RATE_LIMIT_PUBLIC` / `RATE_LIMIT_AUTHENTICATED` | Configuration values exist (100/1000 req/min); middleware implementation pending |

**Production**: use strong `JWT_SECRET_KEY`, TLS termination, restrict `CORS_ORIGINS`, never commit `.env`, and run with `DEBUG=False`.

---

## Project structure

```
Assignment/
â”œâ”€â”€ docker-compose.yml      # Optional MySQL, Redis, Jaeger; full stack (see README)
â”œâ”€â”€ LOCAL_SETUP.md          # Local MySQL/Redis on Windows (detailed)
â”œâ”€â”€ README.md               # This file
â””â”€â”€ backend/
    â”œâ”€â”€ alembic/            # Migration scripts
    â”œâ”€â”€ alembic.ini
    â”œâ”€â”€ app/
    â”‚   â”œâ”€â”€ main.py         # FastAPI app, lifespan, routers
    â”‚   â”œâ”€â”€ api/            # v1 routes, dependencies (JWT/RBAC)
    â”‚   â”œâ”€â”€ core/           # config, database, security
    â”‚   â”œâ”€â”€ middleware/     # CORS, OpenTelemetry
    â”‚   â”œâ”€â”€ models/         # SQLAlchemy models
    â”‚   â”œâ”€â”€ repositories/   # Data access
    â”‚   â”œâ”€â”€ schemas/        # Pydantic schemas
    â”‚   â”œâ”€â”€ services/       # Business logic
    â”‚   â””â”€â”€ utils/          # e.g. Redis cache helpers
    |-- requirements.txt
    |-- requirements-dev.txt
    |-- make_admin.py       # CLI utility to promote users to admin
    |-- test_api.ps1        # PowerShell script for API testing
    |-- TEST_RESULTS.md     # API test results and findings
```

---

## Security best practices

- **JWT**: Short-lived tokens where possible; store **only** the secret server-side; use HTTPS in production.
- **Passwords**: Hashed with bcrypt; registration enforces strength rules in code.
- **RBAC**: Admin-only routes use `require_admin` after `get_current_user`.
- **SQL injection**: SQLAlchemy parameterized queries; avoid raw string concatenation.
- **CORS**: Allow only known front-end origins in production.
- **Errors**: Avoid leaking stack traces when `DEBUG=False`.
- **Dependencies**: Keep frameworks and crypto libraries patched.

---

## Scalability considerations

### Horizontal scaling

- The API is **stateless**: JWTs carry identity; no server-side session store required.
- Deploy **multiple Uvicorn workers** or replicas behind a **load balancer** (nginx, cloud LB, Kubernetes Ingress).
- Use **sticky sessions** only if you add session state later (not needed for JWT-only flows).

### Database optimization

- Use **indexes** on filter/sort columns (email, SKU, status, etc.â€”see migrations).
- Add **read replicas** for heavy read workloads; route read-only queries to replicas and writes to primary.
- Tune **connection pool** sizes (`DB_POOL_SIZE`, `DB_MAX_OVERFLOW`) per instance count to avoid exhausting MySQL connections.

### Caching strategy

- **Redis** backs product list/detail caching patterns and **invalidation** on create/update/delete (`products:*`, `product:{id}` style keys in code).
- Shared Redis ensures all API instances see consistent cache entries and invalidations.
- Choose TTL (`CACHE_TTL`) vs freshness trade-offs; invalidate on writes for strong consistency where needed.

### Microservices migration path

- **Auth** (`AuthService`, `UserRepository`) and **products** (`ProductService`, `ProductRepository`) are natural service boundaries.
- Extract each behind an HTTP/gRPC API and a dedicated database **when** load and team structure justify operational cost.
- Prefer **async events** (queue) for cross-service workflows later (e.g. notifications).

### Rate limiting and circuit breakers

- Config exposes `RATE_LIMIT_*` for future middleware (e.g. Redis token bucket per IP or per user).
- **Circuit breakers** around external calls (future payment, email) prevent cascade failures; pair with timeouts and retries with backoff.

### Monitoring and observability (OpenTelemetry)

- FastAPI is **instrumented** for tracing; spans export toward **Jaeger** via the configured exporter.
- In production, add **metrics** (request rates, latencies, error ratios) and **structured logs** with **trace IDs** for correlation.
- Use dashboards and alerts on saturation (CPU, DB connections, Redis memory).

---

## Future enhancements

- OAuth2 / social login and refresh tokens.
- Email verification and password reset flows.
- Implement **rate limiting** using existing config and Redis.
- Full product **cache** serialization for list/detail (currently partially stubbed for simplicity).
- **Prometheus** metrics and Grafana dashboards.
- File uploads (e.g. product images) with object storage.
- Full-text search (OpenSearch/Elasticsearch) for catalog search.
- Audit log for admin actions.

---

## Troubleshooting

| Issue | What to check |
|-------|----------------|
| **Cannot connect to MySQL** | `docker compose ps`; `DATABASE_URL` host/port/credentials; wait for MySQL **healthy**; run `alembic upgrade head`. |
| **401 on protected routes** | `Authorization: Bearer <token>` header; token not expired; user `is_active`. |
| **403 on POST/PUT/DELETE products** | User role must be **admin** in DB. |
| **Redis warnings on startup** | API can still run; caching is degraded. Check `REDIS_HOST`/`PORT` and Redis container. |
| **No traces in Jaeger** | `OTEL_ENABLED=True`; Jaeger running; `OTEL_EXPORTER_OTLP_ENDPOINT` host/port matches Jaeger **agent**; check app logs for telemetry errors. |
| **Alembic errors** | `DATABASE_URL` must be reachable with **sync** driver (`mysql+pymysql`); same schema as async runtime. |
| **CORS errors from browser** | Add your front-end origin to `CORS_ORIGINS`. |

For backend-only details (Alembic, pytest layout), see [`backend/README.md`](backend/README.md).

**Additional documentation:**
- [`VERIFICATION.md`](VERIFICATION.md) - Complete project verification checklist
- [`backend/TEST_RESULTS.md`](backend/TEST_RESULTS.md) - API test results
- [`backend/make_admin.py`](backend/make_admin.py) - CLI utility for admin promotion
- [`backend/test_api.ps1`](backend/test_api.ps1) - PowerShell API testing script




