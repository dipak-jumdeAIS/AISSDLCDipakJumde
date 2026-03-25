# Implementation Plan — Intelligent Task Management System

**Generated from**: `doc/frd.md` + `doc/tsd.md`  
**Stack**: Node.js 20 LTS · TypeScript 5.x · Express.js 4.x · Prisma 5.x · PostgreSQL · Redis · JWT + bcrypt · Zod · Swagger/OpenAPI 3.0 · Jest + Supertest · Docker · Azure App Service · GitHub Actions  
**Date**: 2026-03-25  

---

## Phase 0: Project Setup & Foundation

**Goal**: Establish a runnable, deployable project skeleton with working CI, database connectivity, and developer tooling.

| ID    | Task                                         | Effort | Dependencies | FRD Ref  | Parallel? | Background Agent? |
|-------|----------------------------------------------|--------|-------------|----------|-----------|------------------|
| T-001 | Initialise Node.js + TypeScript project       | S      | —           | IS-008   | ✅        | No               |
| T-002 | Configure ESLint, Prettier, and tsconfig      | S      | T-001       | BR-NF-001| ✅        | No               |
| T-003 | Set up Express app skeleton (app.ts, server.ts)| S     | T-001       | BR-NF-003| No        | No               |
| T-004 | Configure environment variables (dotenv + Zod validation) | S | T-001 | OWASP A02 | No | No          |
| T-005 | Set up Prisma ORM and connect to PostgreSQL   | M      | T-003       | BR-F-001 | No        | No               |
| T-006 | Author database schema migrations (users, tasks, task_dependencies, task_status_history) | M | T-005 | BR-F-001–BR-F-008 | No | Yes |
| T-007 | Create database seed script with sample data  | S      | T-006       | BR-F-001 | No        | Yes              |
| T-008 | Configure Jest + Supertest test scaffolding   | S      | T-003       | BR-NF-002| ✅        | No               |
| T-009 | Configure Swagger/OpenAPI 3.0 skeleton        | S      | T-003       | BR-NF-003| ✅        | No               |
| T-010 | Set up GitHub Actions CI pipeline (lint, test, build) | S | T-008 | BR-NF-004 | No | Yes         |
| T-011 | Author Dockerfile and docker-compose for local dev | S | T-005  | IS-011   | No        | Yes              |

**Phase 0 Estimated Effort**: ~3 days (S = <4h, M = 4–8h)

---

## Phase 1: User Management & Authentication

**Goal**: Implement secure user registration, login, JWT issuance, and role-based access guard middleware.

### 1a — Database & Models

| ID    | Task                                              | Effort | Dependencies | FRD Ref       | Parallel? | Background Agent? |
|-------|---------------------------------------------------|--------|-------------|---------------|-----------|------------------|
| T-101 | Define User Prisma model (id, email, password_hash, full_name, role, is_active) | S | T-006 | §4 Data Schema | No | No |
| T-102 | Create user repository (findByEmail, findById, create, update, list) | S | T-101 | UC-002        | No        | No               |

### 1b — Service Layer

| ID    | Task                                              | Effort | Dependencies | FRD Ref       | Parallel? | Background Agent? |
|-------|---------------------------------------------------|--------|-------------|---------------|-----------|------------------|
| T-103 | Implement AuthService: register, login, JWT sign/verify (bcrypt + jsonwebtoken) | M | T-102 | A-001, OWASP A07 | No | No |
| T-104 | Implement UserService: list users, get user, deactivate user (PM only) | S | T-102 | UC-002 roles  | No        | No               |

### 1c — API Controllers & Routes

| ID    | Task                                              | Effort | Dependencies | FRD Ref       | Parallel? | Background Agent? |
|-------|---------------------------------------------------|--------|-------------|---------------|-----------|------------------|
| T-105 | POST /auth/register endpoint with Zod input validation | S | T-103, T-004 | UC-002      | No        | No               |
| T-106 | POST /auth/login endpoint returning signed JWT    | S      | T-103       | A-001         | No        | No               |
| T-107 | GET /users endpoint (Team Lead / PM only)         | S      | T-104, T-108| UC-002        | No        | No               |
| T-108 | Implement JWT authentication middleware (authenticateToken) | S | T-103 | A-001 | No   | No               |
| T-109 | Implement role-based authorization middleware (requireRole) | S | T-108 | §3 Permissions Matrix | No | No |

### 1d — Testing

| ID    | Task                                              | Effort | Dependencies | FRD Ref       | Parallel? | Background Agent? |
|-------|---------------------------------------------------|--------|-------------|---------------|-----------|------------------|
| T-110 | Unit tests: AuthService register + login + token validation | M | T-103 | US-001 AC, US-003 AC | No | Yes |
| T-111 | Integration tests: POST /auth/register, POST /auth/login, GET /users | M | T-105–T-107 | US-001–US-003 | No | Yes |

**Phase 1 Estimated Effort**: ~3 days

---

## Phase 2: Task Management (Core CRUD)

**Goal**: Full task lifecycle — create, read, update, delete — with validation, auto Task ID generation, and assignee notifications.

### 2a — Database & Models

| ID    | Task                                              | Effort | Dependencies | FRD Ref       | Parallel? | Background Agent? |
|-------|---------------------------------------------------|--------|-------------|---------------|-----------|------------------|
| T-201 | Define Task Prisma model and task_ref auto-increment sequence | S | T-006 | §4 Data Schema | No | No |
| T-202 | Create TaskRepository (create, findById, findAll, update, delete, findByRef) | M | T-201 | UC-001        | No        | No               |

### 2b — Service Layer

| ID    | Task                                              | Effort | Dependencies | FRD Ref       | Parallel? | Background Agent? |
|-------|---------------------------------------------------|--------|-------------|---------------|-----------|------------------|
| T-203 | TaskService.createTask: validate fields, generate T[NNN] ID, set status=To Do | M | T-202 | US-001        | No        | No               |
| T-204 | TaskService.assignTask: validate permissions, workload warning (≥10 open tasks) | M | T-202 | US-002, US-004| No        | No               |
| T-205 | TaskService.updateTask: field-level update, role permission checks | S | T-202 | UC-001 roles  | No        | No               |
| T-206 | TaskService.deleteTask: Team Lead / PM only     | S      | T-202       | §3 Permissions| No        | No               |
| T-207 | Notification stub service (console/log now; real integration later) | S | T-203 | §9 Notifications | ✅ | No |

### 2c — API Controllers & Routes

| ID    | Task                                              | Effort | Dependencies | FRD Ref       | Parallel? | Background Agent? |
|-------|---------------------------------------------------|--------|-------------|---------------|-----------|------------------|
| T-208 | POST /tasks — create task with Zod schema (title required, priority enum, due date) | S | T-203, T-109 | US-001 | No | No |
| T-209 | GET /tasks/:id — get task by ID or task_ref      | S      | T-202, T-109| UC-001        | No        | No               |
| T-210 | PATCH /tasks/:id — update task (role checks)     | S      | T-205, T-109| US-002        | No        | No               |
| T-211 | DELETE /tasks/:id — delete task (TL/PM only)     | S      | T-206, T-109| §3 Permissions| No        | No               |
| T-212 | PATCH /tasks/:id/assign — assign/reassign task   | S      | T-204, T-109| US-002–US-004 | No        | No               |

### 2d — Input Validation

| ID    | Task                                              | Effort | Dependencies | FRD Ref       | Parallel? | Background Agent? |
|-------|---------------------------------------------------|--------|-------------|---------------|-----------|------------------|
| T-213 | Zod schemas for task creation and update (title max 255, priority enum, past-date rejection) | S | T-208 | §10 Error Handling | No | No |
| T-214 | Global error handler middleware (validation errors → 422, not found → 404, forbidden → 403) | S | T-208 | §10 Error Handling | No | No |

### 2e — Testing

| ID    | Task                                              | Effort | Dependencies | FRD Ref       | Parallel? | Background Agent? |
|-------|---------------------------------------------------|--------|-------------|---------------|-----------|------------------|
| T-215 | Unit tests: TaskService createTask, assignTask, deleteTask | M | T-203–T-206 | US-001, US-002, US-004 | No | Yes |
| T-216 | Integration tests: POST /tasks, GET /tasks/:id, PATCH /tasks/:id/assign | M | T-208–T-212 | US-001, US-002 AC | No | Yes |

**Phase 2 Estimated Effort**: ~4 days

---

## Phase 3: Task Dependencies & Status History

**Goal**: Implement dependency graph management (circular detection, auto-blocking, auto-unblocking) and status change audit trail.

### 3a — Database & Models

| ID    | Task                                              | Effort | Dependencies | FRD Ref       | Parallel? | Background Agent? |
|-------|---------------------------------------------------|--------|-------------|---------------|-----------|------------------|
| T-301 | Define TaskDependency Prisma model with unique constraint (task_id, depends_on_task_id) | S | T-006 | §4 Data Schema | No | No |
| T-302 | Define TaskStatusHistory Prisma model           | S      | T-006       | §4 Data Schema| No        | No               |
| T-303 | Create DependencyRepository (addDependency, removeDependency, getDependencies, getUpstreamIds) | S | T-301 | UC-003 | No | No |
| T-304 | Create StatusHistoryRepository (append, findByTaskId) | S | T-302 | UC-004 | No | No |

### 3b — Service Layer

| ID    | Task                                              | Effort | Dependencies | FRD Ref       | Parallel? | Background Agent? |
|-------|---------------------------------------------------|--------|-------------|---------------|-----------|------------------|
| T-305 | DependencyService.addDependency: circular detection (DFS), persist, re-evaluate Blocked status | L | T-303 | US-005, US-006 | No | No |
| T-306 | DependencyService.removeDependency: remove, re-evaluate Blocked status on remaining deps | M | T-303 | UC-003 A3     | No        | No               |
| T-307 | StatusService.updateStatus: validate transition (BR-009 state machine), append history, trigger auto-unblock | M | T-202, T-304, T-305 | US-008, US-007 | No | No |
| T-308 | Auto-unblock logic: when task → Completed, find all dependents, re-evaluate each | M | T-303, T-307 | US-007        | No        | No               |

### 3c — API Controllers & Routes

| ID    | Task                                              | Effort | Dependencies | FRD Ref       | Parallel? | Background Agent? |
|-------|---------------------------------------------------|--------|-------------|---------------|-----------|------------------|
| T-309 | POST /tasks/:id/dependencies — add dependency    | S      | T-305, T-109| US-005        | No        | No               |
| T-310 | DELETE /tasks/:id/dependencies/:depId — remove dependency | S | T-306, T-109 | UC-003 A3 | No | No |
| T-311 | GET /tasks/:id/dependencies — list dependencies  | S      | T-303, T-109| UC-003        | No        | No               |
| T-312 | PATCH /tasks/:id/status — update status with transition validation | S | T-307, T-109 | US-008 | No | No |
| T-313 | GET /tasks/:id/history — get status history      | S      | T-304, T-109| US-009        | No        | No               |

### 3d — Testing

| ID    | Task                                              | Effort | Dependencies | FRD Ref       | Parallel? | Background Agent? |
|-------|---------------------------------------------------|--------|-------------|---------------|-----------|------------------|
| T-314 | Unit tests: DependencyService circular detection, addDependency, removeDependency | L | T-305–T-306 | US-005, US-006 | No | Yes |
| T-315 | Unit tests: StatusService transition validation, auto-unblock logic | M | T-307–T-308 | US-007, US-008 | No | Yes |
| T-316 | Integration tests: POST /tasks/:id/dependencies, PATCH /tasks/:id/status, GET /tasks/:id/history | L | T-309–T-313 | US-005–US-009 | No | Yes |

**Phase 3 Estimated Effort**: ~6 days

---

## Phase 4: Task Listing, Filtering & Progress Reporting

**Goal**: Implement multi-criteria task filtering, pagination, sorting, and the project progress summary with Redis caching and CSV/PDF export.

### 4a — Service Layer

| ID    | Task                                              | Effort | Dependencies | FRD Ref       | Parallel? | Background Agent? |
|-------|---------------------------------------------------|--------|-------------|---------------|-----------|------------------|
| T-401 | TaskService.listTasks: filter by status, priority, assignee, due date range; pagination (page, limit); sort by any column | M | T-202 | US-010–US-012 | No | No |
| T-402 | ReportingService.getProgressSummary: totals, per-status counts, completion %, per-user workload | M | T-202 | US-013, US-014 | No | No |
| T-403 | Set up Redis client and cache-aside pattern for progress summary (TTL + invalidation on task mutation) | M | T-402 | BR-F-013, BR-NF-005 | No | No |
| T-404 | ReportingService.exportSummary: CSV generation (json2csv) | M | T-402 | US-015        | No        | Yes              |
| T-405 | ReportingService.exportSummary: PDF generation (pdfkit) | M | T-402 | US-015        | No        | Yes              |

### 4b — API Controllers & Routes

| ID    | Task                                              | Effort | Dependencies | FRD Ref       | Parallel? | Background Agent? |
|-------|---------------------------------------------------|--------|-------------|---------------|-----------|------------------|
| T-406 | GET /tasks — list tasks with query params (status, priority, assignedTo, dueDateFrom, dueDateTo, page, limit, sortBy, sortOrder) | S | T-401, T-109 | US-010–US-012 | No | No |
| T-407 | GET /tasks?format=csv — export filtered task list as CSV (TL/PM only) | S | T-401 | UC-005 A2     | No        | No               |
| T-408 | GET /reports/progress — project progress summary (cached) | S | T-403, T-109 | US-013, US-014 | No | No |
| T-409 | GET /reports/progress/export?format=csv|pdf — export report (TL/PM only) | S | T-404–T-405, T-109 | US-015 | No | No |

### 4c — Testing

| ID    | Task                                              | Effort | Dependencies | FRD Ref       | Parallel? | Background Agent? |
|-------|---------------------------------------------------|--------|-------------|---------------|-----------|------------------|
| T-410 | Unit tests: listTasks filter combinations, pagination | M | T-401 | US-010–US-012 AC | No | Yes |
| T-411 | Unit tests: getProgressSummary calculations, Redis cache hit/miss | M | T-403 | US-013–US-014 AC | No | Yes |
| T-412 | Integration tests: GET /tasks with filters, GET /reports/progress | M | T-406–T-409 | US-010–US-015 AC | No | Yes |

**Phase 4 Estimated Effort**: ~5 days

---

## Phase 5: Security Hardening & Production Readiness

**Goal**: Apply OWASP Top 10 mitigations, rate limiting, input sanitisation, audit logging, and security-focused tests.

| ID    | Task                                              | Effort | Dependencies | FRD Ref       | Parallel? | Background Agent? |
|-------|---------------------------------------------------|--------|-------------|---------------|-----------|------------------|
| T-501 | Add helmet.js middleware (security headers: CSP, HSTS, X-Content-Type) | S | T-003 | OWASP A05     | ✅        | No               |
| T-502 | Add rate limiting middleware (express-rate-limit): 100 req/15min per IP | S | T-003 | OWASP A07     | ✅        | No               |
| T-503 | Add CORS policy configuration (whitelist allowed origins) | S | T-003 | OWASP A05     | ✅        | No               |
| T-504 | Ensure all SQL queries go through Prisma (no raw query injection vectors) | S | T-202–T-303 | OWASP A03     | ✅        | No               |
| T-505 | Integrate Azure Key Vault for JWT secret and DB connection string retrieval | M | T-004 | OWASP A02     | No        | No               |
| T-506 | Add structured request/response logging (morgan + Azure Application Insights) | M | T-003 | OWASP A09, BR-NF-007 | No | Yes |
| T-507 | Add input length enforcement and XSS strip on all string inputs | S | T-213 | OWASP A03     | No        | No               |
| T-508 | Security review: validate all authenticated routes have appropriate guards | M | T-108–T-109 | §3 Permissions| No        | No               |
| T-509 | Write security-focused tests: injection attempts, unauthorised access, rate limit triggers | M | T-501–T-508 | OWASP Top 10  | No        | Yes              |

**Phase 5 Estimated Effort**: ~3 days

---

## Phase 6: API Documentation & Developer Experience

**Goal**: Auto-generate and serve OpenAPI 3.0 docs. Ensure developer onboarding is smooth.

| ID    | Task                                              | Effort | Dependencies | FRD Ref       | Parallel? | Background Agent? |
|-------|---------------------------------------------------|--------|-------------|---------------|-----------|------------------|
| T-601 | Complete OpenAPI 3.0 spec for all endpoints (JSDoc + swagger-jsdoc) | M | T-208–T-409 | BR-NF-003, D-003 | No | Yes |
| T-602 | Serve Swagger UI at GET /api-docs              | S      | T-601       | BR-NF-003     | No        | No               |
| T-603 | Write README with local dev setup, seed instructions, API overview | S | T-001–T-011 | BR-NF-006     | No        | Yes              |
| T-604 | Add Postman/Bruno collection for all endpoints  | S      | T-601       | D-003         | ✅        | Yes              |

**Phase 6 Estimated Effort**: ~1.5 days

---

## Phase 7: CI/CD Pipeline & Infrastructure as Code

**Goal**: Full GitHub Actions pipeline targeting Azure Container Registry and Azure App Service, with IaC for all Azure resources.

| ID    | Task                                              | Effort | Dependencies | FRD Ref       | Parallel? | Background Agent? |
|-------|---------------------------------------------------|--------|-------------|---------------|-----------|------------------|
| T-701 | Author CI workflow (lint → test → build → Docker push to ACR) | M | T-010 | BR-NF-004     | No        | Yes              |
| T-702 | Author CD workflow (pull from ACR → deploy to Azure App Service staging slot) | M | T-701 | BR-NF-004, IS-011 | No | Yes |
| T-703 | Author Bicep/Terraform IaC for: App Service Plan, App Service, PostgreSQL Flexible Server, Redis Cache, Key Vault, ACR, Application Insights | L | — | IS-011        | No        | Yes              |
| T-704 | Configure GitHub Actions secrets: AZURE_CREDENTIALS, ACR_LOGIN_SERVER, etc. | S | T-703 | OWASP A02     | No        | No               |
| T-705 | Add staging → production promotion workflow with manual approval gate | M | T-702 | BR-NF-004     | No        | No               |

**Phase 7 Estimated Effort**: ~4 days

---

## Summary

| Phase | Description                              | Total Effort | Background Agent Tasks |
|-------|------------------------------------------|--------------|------------------------|
| 0     | Project Setup & Foundation               | ~3 days      | T-006, T-007, T-010, T-011 |
| 1     | User Management & Authentication         | ~3 days      | T-110, T-111           |
| 2     | Task Management (Core CRUD)              | ~4 days      | T-215, T-216           |
| 3     | Task Dependencies & Status History       | ~6 days      | T-314, T-315, T-316    |
| 4     | Task Listing, Filtering & Reporting      | ~5 days      | T-404, T-405, T-410–T-412 |
| 5     | Security Hardening                       | ~3 days      | T-506, T-509           |
| 6     | API Documentation & Developer Experience | ~1.5 days    | T-601, T-603, T-604    |
| 7     | CI/CD Pipeline & Infrastructure          | ~4 days      | T-701–T-703            |
| **Total** |                                      | **~29 days** |                        |

---

## Dependency Graph (Critical Path)

```
T-001 → T-003 → T-005 → T-006 → T-101 → T-102 → T-103 → T-108 → T-109 → T-208 → T-309 → T-406
                                          ↓                                   ↓
                                        T-201 → T-202 → T-203              T-401 → T-408
                                                          ↓
                                                        T-301 → T-303 → T-305 → T-307 → T-308
```
