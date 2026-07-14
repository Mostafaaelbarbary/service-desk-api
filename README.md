# Service Desk REST API

A small, focused Service Desk backend: customers file tickets, agents work them,
admins get visibility across everything. Built to be simple enough to fully
understand and explain in an interview — no ORM, no extra infrastructure.

## Stack

- **Node.js** + **Express.js** — HTTP server and routing
- **PostgreSQL** via the `pg` library — raw SQL, no ORM
- **JWT** — stateless authentication
- **bcrypt** — password hashing
- **Jest + Supertest** — automated tests
- **GitHub Actions** — CI/CD

## Features

- Register / login with hashed passwords and JWTs
- Three roles: `customer`, `agent`, `admin`, enforced both in the app layer and
  at the database level (Postgres `ENUM` types)
- Customers can create tickets and see only their own; agents/admins can see all
- Agents/admins can assign tickets and change ticket status
- Threaded comments on tickets
- Search (by keyword) and filter (by status/priority/assigned agent) with pagination
- Dashboard stats (totals, breakdown by status/priority, unassigned count) —
  agent/admin only

## Project structure

```
src/
  app.js                 Express app: middleware + route wiring (no server.listen here)
  server.js              Starts the HTTP server (entry point for `npm start`)
  config/db.js           PostgreSQL connection pool
  middleware/
    auth.js               Verifies JWT, attaches req.user
    roles.js              authorize('agent','admin') role guard
    errorHandler.js        Centralized error handling + asyncHandler wrapper
  models/                 Raw parameterized SQL queries (one file per table)
  controllers/            Request handling + business rules
  routes/                 URL -> middleware -> controller wiring
db/
  schema.sql              Table definitions
  migrate.js               Runs schema.sql against the configured database
tests/                    Jest + Supertest test suites
.github/workflows/ci.yml  CI/CD pipeline
```

## Local setup

1. **Install PostgreSQL** and create a database:
   ```bash
   createdb service_desk
   ```

2. **Copy the environment file and fill in your own values:**
   ```bash
   cp .env.example .env
   ```
   Set `DB_USER` / `DB_PASSWORD` to match your local Postgres user, and set
   `JWT_SECRET` to any long random string.

3. **Install dependencies:**
   ```bash
   npm install
   ```

4. **Create the tables:**
   ```bash
   npm run db:migrate
   ```

5. **Run the server:**
   ```bash
   npm run dev     # with auto-restart (nodemon)
   # or
   npm start       # plain node
   ```

6. **Check it's alive:**
   ```bash
   curl http://localhost:3000/health
   # {"status":"ok"}
   ```

## Running tests

Tests run against a real Postgres database (no mocking of the DB layer), so
point `.env` at a database you're okay with truncating between test runs —
or better, use a separate `service_desk_test` database.

```bash
npm test
```

## API overview

All endpoints except `/health`, `/api/auth/register`, and `/api/auth/login`
require an `Authorization: Bearer <token>` header.

| Method | Path                                | Who              | Purpose                        |
|--------|--------------------------------------|------------------|---------------------------------|
| POST   | `/api/auth/register`                | Public           | Create an account               |
| POST   | `/api/auth/login`                   | Public           | Log in, get a JWT               |
| POST   | `/api/tickets`                      | Any logged-in user | Create a ticket               |
| GET    | `/api/tickets`                      | Any logged-in user | List/search/filter tickets    |
| GET    | `/api/tickets/:id`                  | Any logged-in user | Get one ticket                |
| PATCH  | `/api/tickets/:id/assign`           | agent, admin     | Assign a ticket to an agent     |
| PATCH  | `/api/tickets/:id/status`           | agent, admin     | Change ticket status            |
| POST   | `/api/tickets/:ticketId/comments`   | Any logged-in user | Add a comment                 |
| GET    | `/api/tickets/:ticketId/comments`   | Any logged-in user | List comments                 |
| GET    | `/api/dashboard/stats`              | agent, admin     | Ticket counts by status/priority |

Query params on `GET /api/tickets`: `status`, `priority`, `assignedTo`,
`search`, `page`, `pageSize`.

Customers are always restricted to their own tickets, regardless of what
query params or ticket IDs they send — this is enforced in the controllers,
not just hidden in the UI.

## CI/CD (GitHub Actions)

On every push/PR to `main`, `.github/workflows/ci.yml`:

1. Spins up a real Postgres 16 service container
2. Installs dependencies (`npm ci`)
3. Runs the migration against that container
4. Runs the full Jest test suite
5. Boots the app for real and polls `/health` to confirm it starts cleanly
6. On `main` only, after all checks pass: runs a `deploy` job (currently a
   placeholder — wire in your actual deploy target, e.g. a Render/Railway
   deploy hook, before relying on it)

## Notes on design decisions

- **No ORM.** Every query is hand-written parameterized SQL (`$1, $2, ...`),
  which avoids SQL injection and is worth being able to explain line-by-line.
- **Roles and statuses are Postgres `ENUM` types**, not just checked in
  JavaScript — an invalid value can't be written even if application code
  has a bug.
- **`app.js` vs `server.js` are separate** so tests can import the Express
  app and drive it with Supertest without binding a real port.
- **Generic auth error messages** ("Invalid email or password") avoid
  revealing whether an email is registered.
