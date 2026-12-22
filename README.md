# Task 1 - To-Do List App Backend

Secure task-management REST API built with **Node.js, Express, Mongoose and MongoDB**.

## Architecture

```text
src/
  config/        environment validation and MongoDB connection
  models/        Mongoose Task schema (validation, indexes, status hooks)
  views/         JSON presenters (API "view" layer)
  controllers/   HTTP request/response handling
  services/      business logic and database operations
  routes/        versioned REST routes
  middlewares/   validation, origin checks, JSON enforcement, errors
  validators/    Zod input schemas
  utils/         ApiError, async handler, helpers, constants
  app.js         Express application and security middleware
  server.js      startup and graceful shutdown
```

## Run with Docker

```bash
cp .env.example .env
# Edit .env and set strong MONGO_ROOT_PASSWORD and MONGO_APP_PASSWORD
docker compose up --build
```

API: `http://localhost:3000`  
Health: `GET http://localhost:3000/health`

MongoDB is **not** published to the host. The API connects with a dedicated `readWrite` user, not the root user.

Stop:

```bash
docker compose down
```

Remove database volume too:

```bash
docker compose down -v
```

## Run locally without Docker

Requires a running MongoDB instance and Node.js 20+.

```bash
npm install
# Set MONGODB_URI in .env to your local MongoDB connection string
npm start
npm test
```

## Environment variables

| Variable | Purpose |
| --- | --- |
| `MONGO_ROOT_USER` / `MONGO_ROOT_PASSWORD` | MongoDB root account, used only for container initialization |
| `MONGO_DB` / `MONGO_APP_USER` / `MONGO_APP_PASSWORD` | Database and least-privilege application user |
| `MONGODB_URI` | Connection string for running the API outside Docker |
| `CORS_ORIGINS` | Comma-separated list of allowed browser origins |
| `TRUST_PROXY` | Set `true` only behind a trusted reverse proxy |
| `RATE_LIMIT_WINDOW_MINUTES` / `RATE_LIMIT_MAX` | API rate limit |

## API endpoints

Base URL: `/api/v1`

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/tasks` | List tasks. Query: `status`, `priority`, `search`, `page`, `limit`, `sort` |
| `POST` | `/tasks` | Create a task |
| `GET` | `/tasks/:id` | Get one task |
| `PATCH` | `/tasks/:id` | Update allowed fields |
| `PATCH` | `/tasks/:id/status` | Set `pending`, `in_progress` or `completed` |
| `PATCH` | `/tasks/:id/complete` | Mark a task complete |
| `DELETE` | `/tasks/:id` | Delete a task (`204`) |

`sort` values: `newest`, `oldest`, `dueDate`, `title`, `priority`.  
`limit` is bounded to `1..100`; default is `20`.

### Create a task

```bash
curl -X POST http://localhost:3000/api/v1/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Finish To-Do API",
    "description": "Test CRUD and status management",
    "priority": "high",
    "dueDate": "2026-12-31T18:00:00.000Z"
  }'
```

### List / filter / search

```bash
curl "http://localhost:3000/api/v1/tasks?status=pending&priority=high&search=api&page=1&limit=10&sort=newest"
```

### Update, complete, change status, delete

```bash
curl -X PATCH http://localhost:3000/api/v1/tasks/<TASK_ID> \
  -H "Content-Type: application/json" \
  -d '{"title":"Updated title","priority":"low"}'

curl -X PATCH http://localhost:3000/api/v1/tasks/<TASK_ID>/status \
  -H "Content-Type: application/json" \
  -d '{"status":"in_progress"}'

curl -X PATCH http://localhost:3000/api/v1/tasks/<TASK_ID>/complete

curl -X DELETE http://localhost:3000/api/v1/tasks/<TASK_ID>
```

## Status behaviour

- Allowed values: `pending`, `in_progress`, `completed`.
- `completedAt` is set automatically when a task becomes `completed`.
- `completedAt` is cleared when a task leaves `completed`.
- Marking an already-completed task complete is idempotent.

## Validation and error format

- `title`: required, trimmed, 1-120 characters.
- `description`: optional, trimmed, max 1000 characters.
- `priority`: `low`, `medium`, `high`.
- `dueDate`: ISO-8601 datetime with timezone, or `null`.
- Unknown fields are rejected (`400`/`422`).
- Errors: `{ "success": false, "message": "...", "errors": [...] }`.

## Security measures

- Helmet security headers and restrictive CSP for a JSON-only API.
- CORS allowlist and Origin verification on state-changing requests.
- `application/json` enforcement on requests with a body.
- Rate limiting on `/api`.
- Strict 16 KB JSON body limit and malformed JSON handling.
- Zod validation with `.strict()` schemas; no mass assignment.
- Mongoose `strict: 'throw'`, schema validation, ObjectId validation and `sanitizeFilter`.
- `express-mongo-sanitize`-style operator injection is blocked by strict schemas; search input is regex-escaped.
- No database port exposed by Docker Compose; dedicated least-privilege Mongo user.
- Non-root container, read-only filesystem, `cap_drop: ALL`, `no-new-privileges`.
- Generic `500` responses without stack traces.
