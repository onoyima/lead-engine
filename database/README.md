# Lead Engine — Local MySQL Setup

This folder contains the portable **MySQL** schema and sample data for the
**Local Business Lead Engine + Outreach CRM**, ready to import on your
local machine.

## Files

| File | Purpose |
| --- | --- |
| `lead_engine_mysql.sql` | Schema only (4 tables, indexes, FKs). |
| `lead_engine_seed.sql`  | Sample leads, messages, follow-ups, pipeline history. |

## Tables

- **leads** — every discovered business with rating, reviews, contact info, score, stage, and status.
- **messages** — every outreach / inbound message with channel and direction.
- **followups** — scheduled follow-up messages with `sent` / `sent_at` flags.
- **pipeline_history** — audit log of every stage change with optional notes.

## Import (one-shot)

```bash
# 1. create the database
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS lead_engine \
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# 2. import schema
mysql -u root -p lead_engine < database/lead_engine_mysql.sql

# 3. (optional) import sample data
mysql -u root -p lead_engine < database/lead_engine_seed.sql
```

## Verify

```bash
mysql -u root -p lead_engine -e "SHOW TABLES;
  SELECT id, name, city, rating, reviews, score, stage FROM leads;"
```

## Connecting the running app to your local MySQL

The Replit-hosted demo runs on PostgreSQL for instant preview. To run the
**same TypeScript backend** against your local MySQL:

1. `pnpm add mysql2 -F @workspace/db`
2. Replace `lib/db/src/index.ts` with a `drizzle-orm/mysql2` adapter:
   ```ts
   import { drizzle } from "drizzle-orm/mysql2";
   import mysql from "mysql2/promise";
   import * as schema from "./schema";

   const pool = mysql.createPool(process.env.DATABASE_URL!);
   export const db = drizzle(pool, { schema, mode: "default" });
   export * from "./schema";
   ```
3. Set `DATABASE_URL=mysql://user:password@localhost:3306/lead_engine`
4. Re-run `pnpm --filter @workspace/api-server dev`.

The route handlers and the OpenAPI contract are unchanged.
