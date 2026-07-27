# hono-api

REST API built with [Hono](https://hono.dev), [`@hono/zod-openapi`](https://github.com/honojs/middleware/tree/main/packages/zod-openapi), Zod, and the official MongoDB Node.js driver. OpenAPI docs are served via [Scalar](https://scalar.com).

## Stack

- **Framework:** Hono + `@hono/node-server`
- **Validation / OpenAPI:** Zod v4 + `@hono/zod-openapi`
- **Database:** MongoDB (official driver)
- **Logging:** Pino (structured JSON in production, pretty-printed in development)
- **Docs:** OpenAPI 3.1 at `/doc`, interactive reference UI at `/reference`

## Prerequisites

- Node.js ≥ 20.19
- MongoDB instance

## Setup

```bash
npm install
cp .env.example .env   # fill in with real values
npm run dev
```

The server starts at `http://<HOST>:<PORT>` (defaults to `http://localhost:3000`).

- API reference UI: `/reference`
- Raw OpenAPI 3.1 spec: `/doc`
- Health check: `/health`

## Environment variables

See [`.env.example`](./.env.example) for the full list with defaults. `MONGO_URI` and `MONGO_DB_NAME` are required; everything else has a sane default. Config is validated with Zod on startup - the process exits immediately with a clear error if anything is missing or malformed.

## Scripts

| Script              | Description                                    |
| ------------------- | ---------------------------------------------- |
| `npm run dev`       | Start the server with hot reload (`tsx watch`) |
| `npm run build`     | Type-check and emit to `dist/`                 |
| `npm start`         | Run the compiled build (`dist/index.js`)       |
| `npm run typecheck` | Type-check only, no emit                       |
| `npm run lint`      | Lint with ESLint                               |
| `npm run lint:fix`  | Lint and auto-fix                              |
| `npm run check`     | `typecheck` + `lint`                           |
| `npm test`          | Run the Vitest suite                           |

## Project structure

```
src/
  app.ts                 # middleware + route wiring
  index.ts               # process entrypoint, DB connect, graceful shutdown
  config/env.ts          # env loading + validation
  clients/db.ts          # MongoDB connection lifecycle
  lib/                   # shared schemas, OpenAPI helpers, router factory
  middleware/            # logging, error handling, rate limiting, 404s
  features/
    health/              # liveness check
    index/               # root route
    tasks/               # task CRUD (schema, repository, service, handlers, routes)
```

## Notes

- **CORS** is not yet configured for a real deployment target - update the allowed origins in `app.ts` before deploying.
- **Authentication** is not implemented; `/api/v1/*` currently only has rate limiting applied. Add an auth middleware before exposing this beyond a trusted network.
- **Rate limiting** is in-memory and per-process - fine for a single instance, but won't coordinate limits across multiple replicas.