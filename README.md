# Customer onboarding ingest

Small **Express + TypeScript** service that accepts a customer onboarding JSON payload on **`POST /onboarding`**, validates it, and **forwards the same JSON** to a configurable downstream URL (`INGEST_URL`), with structured logging (Pino).

## Prerequisites

- **Node.js 18+** and npm

## Setup

1. Clone or copy this repository and open a terminal in the project root.

2. Install dependencies:

   ```bash
   npm install
   ```

3. Configure environment variables (optional — defaults work for a quick start):

   ```bash
   copy .env.example .env
   ```

   On macOS or Linux:

   ```bash
   cp .env.example .env
   ```

   Edit **`.env`** as needed. See [Environment variables](#environment-variables) below.

## Run

**Development** (TypeScript, reload on change):

```bash
npm run dev
```

**Production-style** (compile, then run Node):

```bash
npm run build
npm start
```

The server listens on **`PORT`** (default **3000**).

## Docker Compose

Run the API and **PostgreSQL 16** together. The **`Customer`** Sequelize model is registered at startup; the HTTP routes do not use the database yet. On first database volume creation, **`sql/init_customers.sql`** is applied so the `customers` table exists.

**Requirements:** [Docker](https://docs.docker.com/get-docker/) and Docker Compose v2.

```bash
docker compose up --build
```

- **API:** [http://localhost:3000](http://localhost:3000) (override host port with `APP_PORT` in a `.env` file next to `docker-compose.yml`).
- **Postgres:** `localhost:5432` (override with `POSTGRES_PORT`). Default user / password / database: `postgres` / `postgres` / `onboarding`.

The **`app`** container sets **`POSTGRES_HOST=postgres`** (service DNS name) plus matching `POSTGRES_USER`, `POSTGRES_PASSWORD`, and `POSTGRES_DB` so the Sequelize client can reach Postgres without a single `DATABASE_URL` variable. Override those four in a Compose `.env` file if you change credentials on the **`postgres`** service.

**Run only Postgres** (for local `npm run dev` against a DB):

```bash
docker compose up postgres
```

Stop and remove containers (data volume is kept unless you remove it explicitly):

```bash
docker compose down
```

## API

| Method | Path          | Description                                      |
| ------ | ------------- | ------------------------------------------------ |
| `GET`  | `/health`     | Liveness check: `{ "status": "ok", "env": ... }` |
| `POST` | `/onboarding` | Accept onboarding JSON and forward to ingest     |

**`POST /onboarding`** body (JSON):

```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com"
}
```

### Try it

Replace the host or port if yours differs.

**curl** (macOS, Linux, Git Bash, or WSL — single quotes keep JSON simple):

```bash
curl -s -X POST http://localhost:3000/onboarding \
  -H "Content-Type: application/json" \
  -d '{"firstName":"John","lastName":"Doe","email":"john.doe@example.com"}'
```

**PowerShell** (good default on Windows):

```powershell
$body = '{"firstName":"John","lastName":"Doe","email":"john.doe@example.com"}'
Invoke-WebRequest -Uri http://localhost:3000/onboarding -Method POST -Body $body -ContentType "application/json; charset=utf-8" -UseBasicParsing
```

## Environment variables

| Variable     | Description                                          | Default                                |
| ------------ | ---------------------------------------------------- | -------------------------------------- |
| `PORT`       | HTTP port                                            | `3000`                                 |
| `NODE_ENV`   | `development` \| `production` \| `test`              | `development`                          |
| `LOG_LEVEL`  | Pino log level (`info`, `debug`, …)                  | `info`                                 |
| `INGEST_URL` | Full URL for the downstream **POST** (path included) | `https://dummy-s3-location.com/ingest` |

For local testing against a real echo service, set **`INGEST_URL`** to something like `https://httpbin.org/post` (full URL including path).

## Database (Sequelize + Postgres)

- **ORM:** [Sequelize](https://sequelize.org/) with [sequelize-typescript](https://github.com/sequelize/sequelize-typescript) (decorator models, `reflect-metadata`).
- **Model:** `src/models/customer.model.ts` maps to table **`customers`** (`id`, `first_name`, `last_name`, `email`, `created_at`). Connection options use **`POSTGRES_HOST`**, **`POSTGRES_PORT`**, **`POSTGRES_USER`**, **`POSTGRES_PASSWORD`**, and **`POSTGRES_DB`** with localhost defaults for local runs; Docker Compose sets these on the **`app`** service (no `DATABASE_URL`).
- **Init SQL:** `sql/init_customers.sql` is mounted into Postgres **`docker-entrypoint-initdb.d`** so the table is created on the **first** time the data volume is initialized. If you already created the volume earlier, remove it with `docker compose down -v` to re-run init (this deletes Postgres data).

## Quality checks

```bash
npm run check        # Prettier + ESLint + TypeScript build
npm run lint         # ESLint only
npm run format       # Prettier write
```

## SQL samples

Example customer queries live in **`sql/customer_queries.sql`**.
