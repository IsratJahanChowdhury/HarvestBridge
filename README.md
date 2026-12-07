# HarvestBridge

HarvestBridge is an agricultural marketplace and shared-logistics coordination
platform, implemented as a unified project with a React web portal, an Express
REST API, and one PostgreSQL database.

## Prerequisites

- Node.js 24 or newer
- npm 11 or newer
- PostgreSQL for database readiness and future data-backed features

## Local setup

1. Copy `.env.example` to `.env` and set `DATABASE_URL` to your local PostgreSQL
   connection string. Never commit `.env` or real credentials.
2. Install dependencies with `npm install`.
3. Generate the Prisma client with `npm run prisma:generate`.
4. Start the API with `npm run dev:backend`.
5. In another terminal, start the portal with `npm run dev:frontend`.

The portal is available at `http://localhost:5173`. The API liveness endpoint is
`http://localhost:3000/api/health`; database readiness is reported separately
at `http://localhost:3000/api/health/ready`.

Useful checks:

- `npm run build` builds both applications.
- `npm run typecheck` type-checks both applications.
- `npm run prisma:validate` validates the Prisma schema.

For the architectural boundaries, workflows, and acceptance targets, see
[docs/architecture.md](docs/architecture.md).