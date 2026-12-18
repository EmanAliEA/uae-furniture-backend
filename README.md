# UAE Furniture Backend API

Backend REST API for the UAE Furniture platform, built with **NestJS 12**, **PostgreSQL 16**, **Prisma 8**, and **Redis 7**.

---

## What This Project Contains

- **Authentication (`src/auth/`):** Email/password auth with JWT access & refresh tokens (`@nestjs/authentication`), Clerk integration (`@clerk/backend`), and OTP verification via SMS (Twilio) and Email (Resend).
- **Users (`src/users/`):** User management (`User` & `Profile` models with `CLIENT`, `WORKER`, and `ADMIN` roles).
- **Database (`src/prisma/`):** Contract-first **Prisma 8** (`@prisma/orm-postgres`) setup with PostgreSQL.
- **Caching & OTP Store (`src/redis/`):** Redis (`ioredis`) for OTP storage and caching.
- **Security & API Docs (`src/main.ts`, `src/common/`):** Built-in security headers, response compression, CORS, DTO validation (`class-validator`), rate limiting (`@nestjs/throttler`), and interactive Swagger docs at `/docs`.
- **Observability:** Instrumented with **NestJS Observe** for traces, logs, metrics, and error tracking.

### Folder Structure

```text
src/
├── main.ts                # App bootstrap, security headers, validation, Swagger (/docs)
├── app.module.ts          # Root module
├── auth/                  # Auth, Clerk provider, OTP, SMS & Email notification modules
├── users/                 # Users controller, service, DTOs, entities
├── prisma/                # Prisma 8 contract (contract.prisma), generated types, db client
├── redis/                 # Redis client service (ioredis)
└── common/                # Shared modules (rate limiting)
migrations/                # Prisma 8 database migrations
test/                      # End-to-end tests
```

---

## What You Need to Run It

- **Node.js** 22+ (or 24)
- **pnpm** (`npm i -g pnpm`)
- **Docker & Docker Compose** (for local PostgreSQL 16 and Redis 7)
- **Environment variables** in `.env` (see [.env.example](./.env.example)):
  - **Required:** `DATABASE_URL`, `REDIS_URL`, `JWT_SECRET`, `CLERK_SECRET_KEY`, `CLERK_PUBLISHABLE_KEY`
  - **Optional (dev defaults exist):** `PORT` (`3000`), `REDIS_KEY_PREFIX`, `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER`, `RESEND_API_KEY`, `MAIL_FROM`, `OBSERVE_APP_KEY`, `OBSERVE_APP_SECRET`

---

## Steps to Run for the First Time

### 1. Install dependencies

```bash
pnpm install
```

### 2. Create your `.env` file

Copy [.env.example](./.env.example) to `.env` and fill in your values:

```bash
cp .env.example .env
```

Example local `.env`:
```env
PORT=3000
NODE_ENV=development
DATABASE_URL="postgresql://postgres:postgres_password@localhost:5432/uae_furniture_db?schema=public"
REDIS_URL="redis://localhost:6379"
JWT_SECRET="replace-with-a-long-random-secret"
CLERK_SECRET_KEY="sk_test_..."
CLERK_PUBLISHABLE_KEY="pk_test_..."
```

*(Generate a strong `JWT_SECRET` with `openssl rand -hex 32`.)*

### 3. Start PostgreSQL and Redis with Docker

```bash
docker compose up -d
```

Default local services & ports (overrideable via `.env`):

| Service | Local URL / Port |
| :--- | :--- |
| PostgreSQL 16 | `localhost:5432` |
| Redis 7 | `localhost:6379` |
| pgweb (Postgres UI) | `http://localhost:8081` |
| Redis Commander (Redis UI) | `http://localhost:8082` |

### 4. Generate Prisma types & apply database migrations

```bash
pnpm run contract:emit
npx prisma db migrate
```

### 5. Start the server

```bash
# Development (watch mode)
pnpm run start:dev

# Production build & start
pnpm run build
pnpm run start:prod
```

- **API:** `http://localhost:3000`
- **Swagger Docs:** `http://localhost:3000/docs`

---

## Steps to Update the Database (Prisma 8)

Whenever you edit models or fields in [src/prisma/contract.prisma](./src/prisma/contract.prisma):

### Recommended Workflow (with Git-tracked migrations)

```bash
# 1. Format the contract
npx prisma contract format

# 2. Regenerate contract.json and contract.d.ts
pnpm run contract:emit

# 3. Create a migration plan in migrations/app/
npx prisma migration plan --name describe_your_change

# 4. Apply the migration to PostgreSQL
npx prisma db migrate
```

Commit `src/prisma/contract.prisma`, `src/prisma/contract.json`, `src/prisma/contract.d.ts`, and `migrations/` to Git.

### Quick Local Prototyping (without migration files)

```bash
pnpm run contract:emit
npx prisma db update
```

For full Prisma 8 syntax rules, first-time baseline setup, and error troubleshooting, see **[PRISMA_GUIDE.md](./PRISMA_GUIDE.md)**.

---

## Useful Scripts

| Command | Description |
| :--- | :--- |
| `pnpm run start:dev` | Run in development watch mode |
| `pnpm run build` | Compile TypeScript to `dist/` |
| `pnpm run start:prod` | Run compiled production server |
| `pnpm run contract:emit` | Regenerate Prisma 8 contract & types |
| `pnpm test` | Run unit tests (Vitest) |
| `pnpm run test:e2e` | Run end-to-end tests |
| `pnpm run lint` | Lint code (Oxlint) |
| `pnpm run format` | Format code (Prettier) |

---

## Observability (Optional)

To connect [NestJS Observe](https://observe.nestjs.com) for tracing, logs, and error tracking:

```bash
npx @nestjs/observe link
```

Approve the code in your browser to write `OBSERVE_APP_KEY` and `OBSERVE_APP_SECRET` into `.env`.
