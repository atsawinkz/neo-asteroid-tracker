# Asteroid Tracker

A live weekly dashboard for near-Earth objects (NEOs) from the NASA NeoWs API.

- Summary cards: total, potentially hazardous, closest, fastest
- Filter by hazard status and sort by distance, size, or velocity
- Scatter plot: velocity vs. miss distance (red = hazardous)
- Detail drawer with size comparison and close-approach history
- Read-through cache in Supabase PostgreSQL (6-hour TTL) so the app stays inside NASA's rate limit

## Architecture

```mermaid
flowchart LR
    User([User Browser]) -->|HTTPS| Web[Next.js App Router / Vercel]

    subgraph AppLayer [Application & API Layer]
        Web --> SSR[Server Components / UI]
        Web --> API[Next.js Route Handlers /api/*]
    end

    API -->|1. Check Cache| DB[(Supabase PostgreSQL)]
    API -->|2. Cache Miss / Expired| NASA[NASA NeoWs API]
    NASA -->|JSON Feed| API
    API -->|3. Normalize & Upsert| DB
```

See [ARCHITECTURE.md](./ARCHITECTURE.md) for the full blueprint.

## Tech Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS + shadcn/ui
- Recharts
- Supabase (PostgreSQL) + Prisma 7 (`@prisma/adapter-pg`)
- Zod

## Setup

1. Get a free NASA API key at https://api.nasa.gov.
2. Create a free Supabase project and copy the Postgres connection string (use the pooler string with `sslmode=require`).
3. Copy `.env.example` to `.env` and fill in `NASA_API_KEY` and `DATABASE_URL`.
4. Install dependencies and create the tables:

```bash
npm install
npx prisma generate
npx prisma migrate deploy   # or: npx prisma db push
```

5. Start the dev server:

```bash
npm run dev
```

Open http://localhost:3000.

> If you have no migration yet, run `npx prisma migrate dev --name init` once to create `prisma/migrations` and apply the schema.

## API

### `GET /api/asteroids`

Query params:

| Param | Format | Notes |
| :--- | :--- | :--- |
| `start` | `YYYY-MM-DD` | Default: today (UTC) |
| `end` | `YYYY-MM-DD` | Default: today + 6 days. Range max 7 days |
| `hazardous` | `true` \| `false` | Optional filter |
| `sort` | `distance` \| `size` \| `velocity` | Default: `distance` |

Response:

```json
{
  "meta": { "total": 42, "hazardousCount": 3, "cachedAt": "2026-12-28T07:00:00.000Z" },
  "data": [
    {
      "id": "2001234",
      "name": "(2026 AB1)",
      "diameterMaxM": 145.2,
      "velocityKmH": 48200.5,
      "missDistanceKm": 1850000,
      "isHazardous": true,
      "approachDate": "2026-12-28"
    }
  ]
}
```

### `GET /api/asteroids/[id]`

Returns the asteroid record and all of its stored close approaches.

## Deploy on Vercel

1. Push the repo to GitHub and import it in Vercel.
2. Add `NASA_API_KEY` and `DATABASE_URL` in the project's Environment Variables (server only, no `NEXT_PUBLIC_` prefix).
3. Deploy. The `postinstall` script runs `prisma generate` before the build.
