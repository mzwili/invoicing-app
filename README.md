# 🧾 Invoicing App

A modern invoicing application built with Next.js 16, React, Drizzle ORM, PostgreSQL, Clerk authentication, Stripe and Resend.

**Live demo:** https://invoicing-app-eta.vercel.app/

## Features
- Clerk authentication
- Create and manage invoices
- Stripe payment integration
- Email delivery with Resend and React Email
- PostgreSQL persistence through Drizzle ORM
- Responsive UI with Tailwind CSS and Radix UI

## Run locally with Docker (recommended)

Requirements: Docker Engine and Docker Compose v2.

```bash
cp .env.example .env
# Edit .env and add your Clerk keys (and Stripe/Resend keys when needed)
docker compose up --build -d
```

Open **http://localhost:3000**. The local PostgreSQL database is exposed on **localhost:5433** (container port 5432). The app waits for the database and applies the Drizzle schema automatically on startup.

See [DOCKER.md](DOCKER.md) for configuration, commands, troubleshooting and database notes.

## Run without Docker

```bash
npm ci
# Configure .env.local with DATABASE_URL and service credentials
npm run dev
```

Available scripts:
- `npm run dev` — Next.js development server
- `npm run build` — production build
- `npm run start` — production server
- `npm run migrate` — Drizzle schema push

## Environment variables

Copy `.env.example` to `.env` for Docker. Required external service credentials include Clerk (`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`). Stripe (`STRIPE_API_SECRET`) and Resend (`RESEND_API_KEY`) are needed for their respective integrations. Do not commit secrets.

## Tech stack
- Next.js 16 / React 19 / TypeScript
- PostgreSQL / Drizzle ORM
- Clerk / Stripe / Resend
- Tailwind CSS / Radix UI

## Author
Mzwili
