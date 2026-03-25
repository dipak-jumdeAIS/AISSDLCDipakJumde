# GitHub Issues — Intelligent Task Management System

**Repository**: `[your-username]/itms-app`  
**Generated from**: `doc/implementation-plan.md`  
**Date**: 2026-03-25  

> **Note**: This file is ready for use with the GitHub MCP once configured.  
> Replace `[your-username]` with your actual GitHub username throughout.

---

## Step 1 — Create Milestones First

```
Use the GitHub MCP to create the following milestones in [your-username]/itms-app:

1. Title: "Phase 0 — Project Setup & Foundation"
   Description: "Repository skeleton, TypeScript config, Prisma, PostgreSQL, CI pipeline, Docker."
   Due date: 2026-04-07

2. Title: "Phase 1 — User Management & Authentication"
   Description: "User model, AuthService, JWT middleware, role-based authorization, user endpoints."
   Due date: 2026-04-14

3. Title: "Phase 2 — Task Management Core CRUD"
   Description: "Task lifecycle: create, read, update, delete, assign. Auto Task ID generation."
   Due date: 2026-04-21

4. Title: "Phase 3 — Dependencies & Status History"
   Description: "Dependency graph, circular detection, auto-blocking/unblocking, status audit trail."
   Due date: 2026-05-05

5. Title: "Phase 4 — Filtering, Reporting & Exports"
   Description: "Multi-criteria task filtering, pagination, progress summary, Redis caching, CSV/PDF export."
   Due date: 2026-05-19

6. Title: "Phase 5 — Security Hardening"
   Description: "OWASP Top 10 mitigations, rate limiting, Key Vault, logging, security tests."
   Due date: 2026-05-26

7. Title: "Phase 6 — API Documentation & DX"
   Description: "OpenAPI 3.0 spec, Swagger UI, README, Postman collection."
   Due date: 2026-06-02

8. Title: "Phase 7 — CI/CD & Infrastructure"
   Description: "GitHub Actions pipelines, Azure Bicep IaC, ACR, App Service, staging/production slots."
   Due date: 2026-06-16
```

---

## Step 2 — Create Labels

```
Use the GitHub MCP to create labels in [your-username]/itms-app:

- Name: "backend",        Color: "#0075ca", Description: "API, service, or repository layer work"
- Name: "database",       Color: "#e4e669", Description: "Schema, migrations, seed data, ORM"
- Name: "testing",        Color: "#d93f0b", Description: "Unit tests, integration tests, test scaffolding"
- Name: "infrastructure", Color: "#bfd4f2", Description: "CI/CD, Docker, IaC, Azure deployment"
- Name: "security",       Color: "#b60205", Description: "OWASP controls, auth, secrets management"
- Name: "documentation",  Color: "#0052cc", Description: "OpenAPI, README, Postman collections"
- Name: "epic",           Color: "#6f42c1", Description: "Phase-level epic issue"
```

---

## Phase 0 Issues — Project Setup & Foundation

---

### Issue P0-EPIC: Epic — Phase 0: Project Setup & Foundation

**Labels**: `epic`  
**Milestone**: Phase 0 — Project Setup & Foundation  

**Description**:  
Establish the runnable project skeleton: TypeScript/Node.js app, PostgreSQL with Prisma migrations, Jest test scaffolding, Swagger skeleton, Dockerfile, and a working GitHub Actions CI pipeline. All subsequent phases depend on this foundation being solid.

**Acceptance Criteria**:
- [ ] `npm start` starts the Express server on the configured port
- [ ] `npm test` runs Jest with zero failures on a clean checkout
- [ ] `npx prisma migrate dev` applies all migrations against a local PostgreSQL instance
- [ ] `npm run build` produces a valid `dist/` TypeScript compilation with no type errors
- [ ] Docker Compose starts the app + database with `docker compose up`
- [ ] GitHub Actions CI pipeline passes on push to `main`

**References**: IS-008, BR-NF-001, BR-NF-004

---

### Issue T-001: Initialise Node.js + TypeScript project structure

**Labels**: `backend`  
**Milestone**: Phase 0 — Project Setup & Foundation  
**Effort**: S (< 4h)  

**Description**:  
Bootstrap the project with `package.json`, `tsconfig.json`, the `src/` directory layout (app.ts, server.ts, config/, controllers/, models/, repositories/, services/, routes/, middleware/), and core dependencies: Express, TypeScript, ts-node-dev.

**Acceptance Criteria**:
- [ ] `src/app.ts` exports a configured Express `app` instance
- [ ] `src/server.ts` starts the server and listens on `process.env.PORT`
- [ ] `tsconfig.json` targets ES2022 with `strict: true`
- [ ] `npm run dev` starts the server with hot-reload via ts-node-dev
- [ ] Project directory structure matches the layout in `doc/tsd.md §2`

**Technical Notes**: Use the existing `src/` folder structure already scaffolded in the repository.

---

### Issue T-002: Configure ESLint, Prettier, and tsconfig

**Labels**: `backend`  
**Milestone**: Phase 0 — Project Setup & Foundation  
**Effort**: S (< 4h)  

**Description**:  
Add ESLint with TypeScript rules, Prettier for formatting, and `.editorconfig` so all contributors produce consistent code. Wire up lint check in the CI pipeline.

**Acceptance Criteria**:
- [ ] `npm run lint` reports zero errors on all files in `src/`
- [ ] `npm run format` reformats files without errors
- [ ] ESLint enforces no-explicit-any, no-unused-vars, consistent-return
- [ ] `.prettierrc` and `.eslintrc.json` are committed

---

### Issue T-004: Configure environment variables with Zod validation

**Labels**: `backend`, `security`  
**Milestone**: Phase 0 — Project Setup & Foundation  
**Effort**: S (< 4h)  

**Description**:  
Use `dotenv` to load env vars and validate them at startup with a Zod schema in `src/config/index.ts`. The app must fail fast with a clear error if required vars are missing. Never commit secrets.

**Acceptance Criteria**:
- [ ] `src/config/index.ts` exports a validated `config` object
- [ ] App throws a descriptive error and exits if `DATABASE_URL`, `JWT_SECRET`, or `PORT` are missing
- [ ] `.env.example` is committed listing all required variables with comments
- [ ] `.env` is in `.gitignore`

**Technical Notes**: See existing `src/config/index.ts` scaffold. Zod `z.object({ ... }).parse(process.env)` pattern.

---

### Issue T-005–T-006: Set up Prisma ORM, PostgreSQL connection, and database schema migrations

**Labels**: `backend`, `database`  
**Milestone**: Phase 0 — Project Setup & Foundation  
**Effort**: M (4–8h)  

**Description**:  
Install and configure Prisma. Author the complete database schema for all four entities: `users`, `tasks`, `task_dependencies`, `task_status_history`. Create the initial migration and verify it applies cleanly.

**Acceptance Criteria**:
- [ ] `prisma/schema.prisma` defines all four models with correct types, FKs, and unique constraints
- [ ] `npx prisma migrate dev --name init` applies without errors against PostgreSQL 16
- [ ] `task_ref` auto-increments and generates values in the format `T001`, `T002`, etc.
- [ ] Circular dependency prevention unique constraint on `(task_id, depends_on_task_id)` is present
- [ ] Prisma Client is generated and importable from `@prisma/client`

**Technical Notes**: See ER diagram in `doc/tsd.md §4.1`. Use `Prisma.sql` tagged templates for any raw queries, never string interpolation (OWASP A03).

---

### Issue T-007: Create database seed script

**Labels**: `database`  
**Milestone**: Phase 0 — Project Setup & Foundation  
**Effort**: S (< 4h)  

**Description**:  
Author `prisma/seed.ts` to populate the database with sample users (each role represented), sample tasks, dependencies, and status history entries. Wire it to `prisma db seed`.

**Acceptance Criteria**:
- [ ] `npx prisma db seed` runs without errors
- [ ] At least one user per role: Developer, Team Lead, Project Manager, QA Engineer
- [ ] At least 5 tasks with varying status, priority, and assignees
- [ ] At least 2 task dependencies and 3 status history records are seeded
- [ ] Seed is idempotent (safe to run multiple times with upsert)

**References**: Sample data in `src/data/`

---

### Issue T-008: Configure Jest + Supertest test scaffolding

**Labels**: `testing`  
**Milestone**: Phase 0 — Project Setup & Foundation  
**Effort**: S (< 4h)  

**Description**:  
Install Jest with `ts-jest`, Supertest, and configure `jest.config.ts`. Set up a test database strategy (separate `TEST_DATABASE_URL`) and a global test setup file that runs migrations on the test DB before the suite.

**Acceptance Criteria**:
- [ ] `npm test` discovers and runs all `*.test.ts` files
- [ ] Tests connect to a dedicated test database (not production)
- [ ] Coverage report is generated in `coverage/`
- [ ] A sample placeholder test passes to confirm the scaffold works

---

### Issue T-010–T-011: GitHub Actions CI and Dockerfile

**Labels**: `infrastructure`  
**Milestone**: Phase 0 — Project Setup & Foundation  
**Effort**: S (< 4h)  

**Description**:  
Create `.github/workflows/ci.yml` that runs lint, tests, and TypeScript build on every push. Create `Dockerfile` (multi-stage) and `docker-compose.yml` for local development with Postgres and the API.

**Acceptance Criteria**:
- [ ] CI workflow triggers on push to `main` and all pull requests
- [ ] CI steps: checkout → install → lint → test → build
- [ ] `Dockerfile` uses a multi-stage build (builder + runtime) based on `node:20-alpine`
- [ ] `docker compose up` starts the API and PostgreSQL and the API responds on `http://localhost:3000/health`
- [ ] `GET /health` endpoint returns `{ status: "ok" }`

---

## Phase 1 Issues — User Management & Authentication

---

### Issue P1-EPIC: Epic — Phase 1: User Management & Authentication

**Labels**: `epic`, `backend`, `security`  
**Milestone**: Phase 1 — User Management & Authentication  

**Description**:  
Implement the full authentication flow: user registration, login, JWT issuance, and the authentication + authorization middleware that protects all subsequent routes. Includes the Users list endpoint for Team Leads and PMs.

**Acceptance Criteria**:
- [ ] `POST /auth/register` creates a user with a bcrypt-hashed password
- [ ] `POST /auth/login` returns a signed JWT valid for 24h
- [ ] All routes added in Phases 2–4 return `401` without a valid JWT
- [ ] Role checks return `403` for insufficient permissions
- [ ] Auth unit test coverage ≥ 80%

---

### Issue T-103: Implement AuthService (register, login, JWT)

**Labels**: `backend`, `security`  
**Milestone**: Phase 1 — User Management & Authentication  
**Effort**: M (4–8h)  

**Description**:  
Implement `src/services/AuthService.ts` with `register` (hash password with bcrypt, persist user), `login` (verify credentials, sign JWT), and `verifyToken` (decode and validate JWT). Use `jsonwebtoken` and `bcrypt`.

**Acceptance Criteria**:
- [ ] Passwords are hashed with `bcrypt` at cost factor ≥ 12
- [ ] JWT payload contains `{ userId, email, role }` and is signed with `config.jwtSecret`
- [ ] `register` throws `ConflictError` if email already exists
- [ ] `login` throws `UnauthorizedError` on wrong credentials (same error message for both bad email and bad password to prevent user enumeration — OWASP A07)
- [ ] JWT expiry is configurable via env var `JWT_EXPIRES_IN`

**References**: A-001, OWASP A07

---

### Issue T-105–T-106: Auth endpoints (POST /auth/register, POST /auth/login)

**Labels**: `backend`, `security`  
**Milestone**: Phase 1 — User Management & Authentication  
**Effort**: S (< 4h)  

**Description**:  
Implement the two authentication REST endpoints with Zod input validation. Register accepts `{ email, password, fullName, role }`. Login accepts `{ email, password }` and returns `{ token, user }`.

**Acceptance Criteria**:
- [ ] `POST /auth/register` returns `201` with `{ userId, email, role }` on success
- [ ] `POST /auth/register` returns `422` with field-level errors for invalid input
- [ ] `POST /auth/login` returns `200` with `{ token, expiresAt, user }` on success
- [ ] `POST /auth/login` returns `401` with `"Invalid credentials"` for wrong email/password
- [ ] Passwords are never returned in any response body

**References**: US-001 AC, US-002 AC

---

### Issue T-108–T-109: JWT auth middleware and role-based authorization middleware

**Labels**: `backend`, `security`  
**Milestone**: Phase 1 — User Management & Authentication  
**Effort**: S (< 4h)  

**Description**:  
Implement `src/middleware/authenticateToken.ts` (extracts and verifies JWT from `Authorization: Bearer` header) and `src/middleware/requireRole.ts` (checks `req.user.role` against allowed roles array).

**Acceptance Criteria**:
- [ ] Missing or malformed token returns `401 Unauthorized`
- [ ] Expired token returns `401` with message `"Token expired"`
- [ ] Valid token sets `req.user = { userId, email, role }`
- [ ] `requireRole(['team_lead', 'project_manager'])` returns `403` for Developer role
- [ ] Middleware is composable: `router.get('/users', authenticateToken, requireRole(['team_lead']), handler)`

**References**: §3 Permissions Matrix, A-001

---

### Issue T-110–T-111: Auth unit + integration tests

**Labels**: `testing`, `security`  
**Milestone**: Phase 1 — User Management & Authentication  
**Effort**: M (4–8h)  

**Description**:  
Write unit tests for `AuthService` (register, login, verifyToken) and integration tests for `POST /auth/register` and `POST /auth/login` covering success paths, validation errors, duplicate email, and wrong credentials.

**Acceptance Criteria**:
- [ ] Unit tests cover: successful register, duplicate email conflict, successful login, wrong password, token verification
- [ ] Integration tests cover: `201` on valid register, `409` on duplicate email, `200` on valid login, `401` on wrong password, `422` on missing fields
- [ ] All tests pass with `npm test`
- [ ] AuthService coverage ≥ 80%

---

## Summary of All Issues

| Issue ID | Title | Labels | Milestone |
|----------|-------|--------|-----------|
| P0-EPIC | Epic — Phase 0: Project Setup & Foundation | epic | Phase 0 |
| T-001 | Initialise Node.js + TypeScript project structure | backend | Phase 0 |
| T-002 | Configure ESLint, Prettier, and tsconfig | backend | Phase 0 |
| T-004 | Configure environment variables with Zod validation | backend, security | Phase 0 |
| T-005–T-006 | Prisma ORM, PostgreSQL connection, database schema migrations | backend, database | Phase 0 |
| T-007 | Create database seed script | database | Phase 0 |
| T-008 | Configure Jest + Supertest test scaffolding | testing | Phase 0 |
| T-010–T-011 | GitHub Actions CI and Dockerfile | infrastructure | Phase 0 |
| P1-EPIC | Epic — Phase 1: User Management & Authentication | epic, backend, security | Phase 1 |
| T-103 | Implement AuthService (register, login, JWT) | backend, security | Phase 1 |
| T-105–T-106 | Auth endpoints (POST /auth/register, POST /auth/login) | backend, security | Phase 1 |
| T-108–T-109 | JWT auth middleware and role-based authorization middleware | backend, security | Phase 1 |
| T-110–T-111 | Auth unit + integration tests | testing, security | Phase 1 |

---

## How to Create These Issues via GitHub MCP

Once the GitHub MCP server is configured with a token that has `repo` and `issues` scopes, send these prompts in Copilot Chat:

```
Use the GitHub MCP to create a milestone in [your-username]/itms-app:
- Title: "Phase 0 — Project Setup & Foundation"
- Description: "Repository skeleton, TypeScript config, Prisma, PostgreSQL, CI pipeline, Docker."
```

Then for each issue:

```
Use the GitHub MCP to create an issue in [your-username]/itms-app:
- Title: "Initialise Node.js + TypeScript project structure"
- Body: [paste the markdown body from this file]
- Labels: ["backend"]
- Milestone: "Phase 0 — Project Setup & Foundation"
```

### GitHub CLI Alternative

If using the GitHub CLI (`gh`):

```powershell
# Create a milestone (requires API call)
gh api repos/[your-username]/itms-app/milestones --method POST \
  -f title="Phase 0 — Project Setup & Foundation" \
  -f description="Repository skeleton, TypeScript config, Prisma, PostgreSQL, CI pipeline, Docker." \
  -f due_on="2026-04-07T00:00:00Z"

# Create an issue
gh issue create --repo [your-username]/itms-app \
  --title "Initialise Node.js + TypeScript project structure" \
  --label "backend" \
  --body-file issue-t001.md
```
