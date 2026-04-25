# Local Business Lead Engine + Outreach CRM

A complete prospecting and CRM system that finds local businesses without
websites, scores them, manages them through a sales pipeline, automates
WhatsApp outreach, schedules follow-ups, and auto-generates demo websites.

## Architecture

Pnpm monorepo. Frontend, backend and database are independent packages with
shared types via OpenAPI.

| Package | Path | Purpose |
| --- | --- | --- |
| `@workspace/lead-engine` | `artifacts/lead-engine` | React + Vite UI (mounted at `/`). |
| `@workspace/api-server`  | `artifacts/api-server`  | Express API (`/api`). |
| `@workspace/db`          | `lib/db`                | Drizzle ORM + Postgres schema. |
| `@workspace/api-spec`    | `lib/api-spec`          | OpenAPI contract + orval codegen. |
| `@workspace/api-client-react` | `lib/api-client-react` | Generated React Query hooks. |
| `@workspace/api-zod`     | `lib/api-zod`           | Generated Zod request/response schemas. |

## Database

The running app uses **Replit's PostgreSQL** (Drizzle ORM). The user
explicitly asked for an importable **MySQL** dump for their local machine, so
both are provided:

- Live demo: Postgres via `DATABASE_URL`. Schema in `lib/db/src/schema/`.
- Local import: `database/lead_engine_mysql.sql` (schema) and
  `database/lead_engine_seed.sql` (sample rows). See `database/README.md`
  for one-shot import + how to swap the running app onto MySQL.

Tables: `leads`, `messages`, `followups`, `pipeline_history`.

## Lead Discovery

`artifacts/api-server/src/lib/places.ts` integrates Google Places (Text
Search + Place Details). When `GOOGLE_PLACES_API_KEY` is unset (or fails),
the service falls back to a deterministic **demo lead generator** so the
system stays fully usable.

## Scoring

`artifacts/api-server/src/lib/scoring.ts` implements:
`score = rating * log10(reviews+1) + (no_website ? 10 : 0) + (has_phone ? 5 : 0)`,
`isQualifiedLead()` and `hasRealWebsite()` (filters out social-only sites).

## Frontend pages

- `/` Dashboard (KPIs, pipeline distribution chart, recent leads).
- `/leads` Filterable + searchable table with CSV export.
- `/leads/:id` Lead detail with score, message composer (preset templates),
  follow-up scheduler (Day +2/+5/+10), notes editor, stage selector.
- `/pipeline` Kanban with stage selector per card.
- `/scan` City scan launcher with results list + source badge.
- `/demo/:id` Auto-generated demo website (the conversion asset).
- `/followups` Upcoming follow-ups + "Run due follow-ups now" trigger.

Identity: dark UI with a green radar accent (`primary`) for the
lead-hunter / sales-floor feel; "no website" is the strongest signal and
gets the destructive (red) badge everywhere.

## Backend routes

All under `/api` and registered in `artifacts/api-server/src/routes/index.ts`:
`GET /healthz`, `GET /stats`, `GET|POST /leads`, `GET|PATCH|DELETE /leads/:id`,
`POST /leads/:id/messages`, `POST /leads/:id/followups`,
`GET /leads/:id/demo`, `GET /pipeline`, `POST /scan`, `POST /followups/run`.

Outbound messages auto-advance `new -> contacted` and stamp
`lastContactedAt`; inbound messages move the lead to `replied`. Stage
changes are mirrored to `pipeline_history`.

## Workflows

- `artifacts/api-server: API Server` — Express API on port 8080.
- `artifacts/lead-engine: web` — Vite dev on port 19500.

## Codegen + DB push

```bash
pnpm --filter @workspace/api-spec run codegen
pnpm --filter @workspace/db run push
pnpm run typecheck
```

## Optional environment

- `GOOGLE_PLACES_API_KEY` — enables real Places API. Without it, demo data.
