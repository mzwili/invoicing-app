# Run Invoicing App locally with Docker Compose

This setup runs the existing Next.js app and a local PostgreSQL 16 database. Clerk, Stripe and Resend remain external services and require their own credentials.

## Requirements
- Docker Engine
- Docker Compose v2 (`docker compose`)

## 1. Configure environment

```bash
cp .env.example .env
```

Edit `.env` and add valid Clerk keys. Add Stripe and Resend keys if you use payments or email. Never commit `.env`.

The Clerk publishable key is passed as a Docker build argument because Next.js embeds `NEXT_PUBLIC_*` variables into browser assets at build time. Rebuild after changing it.

## 2. Start

```bash
docker compose up --build -d
```

Open http://localhost:3000. PostgreSQL is exposed to your host at `localhost:5433`; the app connects internally using `db:5432`. Port 5433 avoids conflict with a PostgreSQL server already using host port 5432.

On startup, the app waits for PostgreSQL health and runs `drizzle-kit push` before starting Next.js.

## Useful commands

```bash
docker compose ps
docker compose logs -f app
docker compose down                 # preserve database volume
docker compose up --build -d        # rebuild app
docker compose exec db psql -U postgres -d invoicing
docker compose down -v              # DELETE local database data
```

## Notes
- Database data persists in the `postgres_data` named volume.
- The app container must use `db:5432`, not `localhost:5433`.
- Local PostgreSQL SSL is disabled; hosted databases retain SSL by default.
- Clerk, Stripe and Resend are not emulated by Docker. Configure their test credentials and local redirect/webhook settings in their dashboards.
- If host port 5433 is occupied, set `POSTGRES_PORT=5434` in `.env`.
- If you change the PostgreSQL password after the volume was initialized, the existing database retains its old password. For a disposable development database, `docker compose down -v` resets it and deletes all local data.
