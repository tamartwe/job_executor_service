# Job Executor

An async job executor with a generic job registry, parallel execution (3 concurrent), in-memory persistence, and a paginated REST API built with Node.js, TypeScript, Express, and Zod.

## Features

- Generic job registry — add new job types by registering a handler; no changes to the executor or API layer required
- Asynchronous background executor — polls every 2 s, runs up to 3 jobs in parallel
- Failed jobs are never auto-retried — only the `POST /jobs/:id/retry` endpoint triggers a retry
- Fully paginated `GET /jobs` list endpoint
- Demo job — configurable sleep + random failure probability

## API

### GET /jobs

Returns a paginated list of all jobs and their current status.

**Query params**

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `page` | integer | `1` | Page number (1-based) |
| `limit` | integer | `20` | Items per page (max 100) |

**Response 200**
```json
{
  "data": [
    {
      "id": "uuid",
      "type": "demo",
      "params": { "timeout": 2000, "failureProbability": 0.1 },
      "status": "success",
      "createdAt": "2026-06-11T08:00:00.000Z",
      "updatedAt": "2026-06-11T08:00:02.000Z"
    }
  ],
  "total": 1,
  "totalPages": 1,
  "page": 1,
  "limit": 20
}
```

### POST /jobs

Creates a new job that will be picked up by the background executor.

**Request body**
```json
{ "type": "demo", "params": { "timeout": 2000, "failureProbability": 0.2 } }
```

**Response 201**
```json
{ "id": "uuid", "type": "demo", "params": { ... }, "status": "pending", "createdAt": "...", "updatedAt": "..." }
```

**Errors**

| Status | Reason |
|--------|--------|
| `400` | Validation error (missing/invalid fields or unknown job type) |

### POST /jobs/:id/retry

Resets a `failed` job back to `pending` so the executor picks it up again.

**Response 200**
```json
{ "id": "uuid", "type": "demo", "params": { ... }, "status": "pending", ... }
```

**Errors**

| Status | Reason |
|--------|--------|
| `404` | Job not found |
| `409` | Job is not in `failed` state |

## Demo Job Params

| Param | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `timeout` | integer (ms) | 0–30 000 | How long the job sleeps before completing |
| `failureProbability` | number | 0–0.3 | Probability that the job throws an error |

## Project Structure

```
src/
  types/index.ts              — Job, JobStatus, PaginatedResult interfaces
  schemas/
    pagination.schema.ts      — shared Zod page/limit schema
    job.schema.ts             — createJobSchema (type + params)
  lib/
    errors.ts                 — AppError, NotFoundError, ValidationError, ConflictError
    logger.ts                 — Pino structured logger
  jobs/
    registry.ts               — JobHandler interface + createJobRegistry()
    demo.job.ts               — Demo job handler
  dal/
    job.store.ts              — JobStore interface + createJobStore()
  services/
    job.service.ts            — Business logic (create, list, retry)
    executor.service.ts       — Background polling executor
  controllers/
    job.controller.ts         — HTTP boundary (parse → validate → service → respond)
  routes/
    job.routes.ts             — Express router wiring
  app.ts                      — DI factory (createApp)
  index.ts                    — Server entry point
```

## Getting Started

```bash
cp .env.example .env
npm install
npm run dev        # development with live reload
npm run build      # compile to dist/
npm start          # run compiled output
```

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Run with tsx watch (live reload) |
| `npm run build` | Compile TypeScript to dist/ |
| `npm start` | Run compiled output |
| `npm run lint` | Lint all .ts files |
| `npm run lint:fix` | Auto-fix lint errors |
| `npm run format` | Prettier format all files |

## Stack

- **Runtime**: Node.js 20+
- **Language**: TypeScript (strict mode, ESM)
- **Framework**: Express 5
- **Validation**: Zod
- **Logger**: Pino + pino-pretty
- **Linter**: ESLint (Airbnb) + Prettier
