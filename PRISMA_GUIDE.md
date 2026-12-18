# Prisma 8 Developer Guide & Cheat Sheet

This project uses **Prisma 8** (`@prisma/orm-postgres`), which introduces a contract-first architecture for PostgreSQL. Define your data models once and get a fully typed TypeScript client with autocomplete for every table, column, and relation.

---

## 📋 Requirements

- **PostgreSQL 15 or newer.** Older servers are not supported. Run `SELECT version()` against your server to verify.
- The CLI never connects to your database without explicit consent. Pass `--probe-db` to `pnpm prisma orm init` if you want `init` to verify the server version itself.

---

## 📁 Project Files

| File | Purpose |
| :--- | :--- |
| [`src/prisma/contract.prisma`](src/prisma/contract.prisma) | Your data contract — define models and enums here |
| [`prisma.config.ts`](prisma.config.ts) | CLI configuration (contract path & `DATABASE_URL`) |
| [`src/prisma/db.ts`](src/prisma/db.ts) | Database client (`import { db } from './prisma/db'`) |
| `src/prisma/contract.json` | Compiled contract (generated — commit to git) |
| `src/prisma/contract.d.ts` | Contract TypeScript types (generated — commit to git) |

---

## 📝 1. Your Data Contract & Syntax Rules (`src/prisma/contract.prisma`)

1. **Header:** Every contract file must start with:
   ```prisma
   // use prisma-8
   ```
2. **No `generator` or `datasource` blocks:**
   - Connection string is configured in [`prisma.config.ts`](prisma.config.ts).
   - Client types are generated via `pnpm run contract:emit` into `src/prisma/contract.d.ts` and `src/prisma/contract.json` (commit both files to git).
3. **Field Syntax Differences:**
   - **Client-generated UUID:** Write `@id @onCreate(uuid())` (or `@id @onCreate(uuid(7))`) instead of `@id @default(uuid())`.
   - **Updated timestamp:** Write `updatedAt temporal.UpdatedAt` instead of `@updatedAt`.
   - **Created timestamp:** Write `createdAt DateTime @default(now()) @onCreate(now())`.
   - **Decimal precision/scale:** Write `Decimal(precision: 10, scale: 2)` instead of `@db.Decimal(10, 2)`.
   - **Check constraints:** Native model-level attribute supported:
     ```prisma
     @@check(expression: sql`"xPct" >= 0 AND "xPct" <= 100`, name: "chk_hotspot_x_pct_range")
     ```

### Querying Example

Every model defined in your contract can be queried with full IDE autocomplete and type inference:

```typescript
import { db } from './prisma/db';

const user = await db.orm.public.User
  .where({ email: 'alice@example.com' })
  .first();
```

---

## ⚙️ 2. Configuration (`prisma.config.ts`)

[`prisma.config.ts`](prisma.config.ts) tells the CLI where your contract lives and how to connect to PostgreSQL. It loads environment variables from `.env` automatically:

```typescript
import 'dotenv/config';
import { definePrismaConfig } from '@prisma/cli-engine';
import { defineConfig as ormConfig } from '@prisma/orm-postgres/config';

export default definePrismaConfig({
  orm: ormConfig({
    contract: './src/prisma/contract.prisma',
    db: {
      connection: process.env['DATABASE_URL']!,
    },
  }),
});
```

---

## 🛠️ 3. First-Time Project / Database Setup

When setting up the project on a fresh machine or empty database:

```bash
# 1. Start PostgreSQL and Redis containers
docker compose up -d

# 2. Format schema and emit TypeScript types
npx prisma contract format
pnpm run contract:emit

# 3. Create the initial baseline migration package
npx prisma migration plan --from @empty --name init_database

# 4. Apply the migration to PostgreSQL
npx prisma db migrate
```

---

## 🔄 4. Day-to-Day Workflow: Updating the Schema

Whenever you add, modify, or remove models/fields in `src/prisma/contract.prisma`:

### Workflow A: Production / Migration Workflow (Recommended)
Use this when you want version-controlled migration files in Git:

```bash
# Step 1: Format your contract
npx prisma contract format

# Step 2: Compile contract & generate TypeScript types
pnpm run contract:emit

# Step 3: Plan the migration (creates files in migrations/app/)
npx prisma migration plan --name add_discount_to_products

# Step 4: Apply the planned migration to your database
npx prisma db migrate
```

### Workflow B: Fast Prototyping (Local Dev Only)
Use this if you are testing ideas and don't want to create migration files yet:

```bash
# Step 1: Compile types
pnpm run contract:emit

# Step 2: Directly sync your live database to match contract.prisma
npx prisma db update
```

### Useful CLI Commands

```bash
pnpm prisma contract emit       # Update contract.json and contract.d.ts
pnpm prisma db init             # Create tables in the database
pnpm prisma migration status    # Show migration status
```

---

## 🩺 5. Troubleshooting Common Errors

### `[DRIVER.CONNECTION_FAILED] Database connection failed`
- **Reason:** PostgreSQL is not running or unreachable.
- **Fix:** Start your Docker container:
  ```bash
  docker compose up -d
  ```

### `[MIGRATION.PATH_UNREACHABLE] No on-disk migrations for contract space "app"`
- **Reason:** `prisma db migrate` was run, but `migrations/app/` is empty.
- **Fix:** Plan the migration first:
  ```bash
  npx prisma migration plan --from @empty --name init_database
  ```

### `[MIGRATION.MARKER_MISMATCH] The database is at a contract that is not in the migration graph`
- **Reason:** The live database marker is at a version not matching `migrations/app/` (e.g. after a migration was deleted or re-planned).
- **Fix:** Reconcile your live database to the current contract:
  ```bash
  npx prisma db update
  ```

### `[MIGRATION.PLAN_ORIGIN_UNKNOWN] Cannot determine the plan origin`
- **Reason:** Attempting to plan a new migration before running `prisma db migrate` to establish the `db` ref.
- **Fix:** Apply the pending migration first:
  ```bash
  npx prisma db migrate
  ```

---

## 🔌 6. Database Connection Info (Local Dev)

From `.env`:
- **Host:** `localhost`
- **Port:** `5432`
- **Database:** `uae_furniture_db`
- **User:** `postgres`
- **Password:** `postgres_password`
- **Connection String:** `postgresql://postgres:postgres_password@localhost:5432/uae_furniture_db?schema=public`

---

## 📦 7. Monorepo Notes (pnpm Workspaces)

If this project lives inside a pnpm workspace:

- **Catalogs:** When the workspace's `pnpm-workspace.yaml` defines a `catalogs` entry for `prisma` or `@prisma/orm-postgres`, pnpm uses the catalog version everywhere (including `init`). To use the published `latest` instead, update or remove the catalog entry and run `pnpm install`.
- **`pnpm dlx`:** Inside a workspace, `pnpm dlx prisma@latest orm init …` still resolves dependencies through the workspace's catalog/overrides rather than the registry.
