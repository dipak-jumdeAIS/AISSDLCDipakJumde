# Technical Specification Document (TSD)

**Project**: Intelligent Task Management System
**Version**: 1.0
**Date**: March 25, 2026
**Status**: Draft
**Prepared by**: Solutions Architecture Team
**BRD Reference**: doc/brd.md v1.0

---

## Table of Contents

1. [Technical Overview](#1-technical-overview)
2. [System Architecture](#2-system-architecture)
3. [Technology Stack Recommendations](#3-technology-stack-recommendations)
4. [Data Architecture](#4-data-architecture)
5. [API Design](#5-api-design)
6. [Security Architecture](#6-security-architecture)
7. [Integration Points](#7-integration-points)
8. [Infrastructure & Deployment Architecture](#8-infrastructure--deployment-architecture)
9. [Performance & Scalability Design](#9-performance--scalability-design)
10. [Technical Risks & Mitigations](#10-technical-risks--mitigations)
11. [Non-Functional Requirements Traceability](#11-non-functional-requirements-traceability)

---

## 1. Technical Overview

The Intelligent Task Management System is a cloud-native REST API application deployed on Microsoft Azure. It provides a structured backend platform for creating, assigning, tracking, and reporting on tasks within a software development team context.

The system is designed as a **layered monolith** — a single deployable unit with clearly separated concerns across presentation (API), application (business logic), and data layers. This aligns with BR-NF-001 (modular architecture) while avoiding the operational overhead of microservices for the stated team size (A-002: 2–50 members). The architecture is designed to be container-packaged for portability and hosted on Azure App Service backed by Azure Database for PostgreSQL.

Key technical characteristics:

- Stateless REST API with JWT-based authentication
- PostgreSQL relational database with enforced referential integrity for dependency and assignment rules
- Server-side dependency validation (circular detection, auto-blocking) implemented in the application layer
- CI/CD pipeline via GitHub Actions targeting Azure Container Registry and Azure App Service
- OpenAPI 3.0 documentation auto-generated and served alongside the API

---

## 2. System Architecture

### 2.1 Architecture Style

**Layered Monolith** with modular internal structure. Rationale:
- BR-NF-001 requires separation of concerns, which is fully achievable within a well-structured monolith
- A-002 scopes the user base to 2–50 members — microservices overhead is unjustified at this scale
- IS-008 requires modular architecture to support independent component development and testing
- Single deployment unit simplifies Azure hosting costs and CI/CD complexity for the initial release (IS-011)

### 2.2 High-Level Component Diagram

```mermaid
graph TD
    subgraph Client["Client Layer"]
        WEB[Web Browser / API Client]
        APIDOC[Swagger UI - API Docs]
    end

    subgraph Azure["Azure Cloud (australiaeast / eastus)"]
        subgraph AppTier["Application Tier — Azure App Service"]
            GW[API Gateway / Reverse Proxy\nnginx]
            subgraph API["Node.js REST API"]
                AUTH_MOD[Auth Module]
                USER_MOD[User Module]
                TASK_MOD[Task Module]
                DEP_MOD[Dependency Module]
                REPORT_MOD[Reporting Module]
                HIST_MOD[History Module]
            end
        end

        subgraph DataTier["Data Tier"]
            DB[(Azure Database\nfor PostgreSQL\nFlexible Server)]
            CACHE[(Azure Cache\nfor Redis)]
        end

        subgraph SecTier["Security & Identity"]
            KV[Azure Key Vault\nSecrets & Connection Strings]
            MI[Managed Identity]
        end

        subgraph Observability["Observability"]
            AI[Azure Application\nInsights]
            LOG[Azure Log\nAnalytics Workspace]
        end

        subgraph CICD["CI/CD"]
            GHA[GitHub Actions\nWorkflow]
            ACR[Azure Container\nRegistry]
        end
    end

    WEB -->|HTTPS / JWT| GW
    APIDOC -->|HTTPS| GW
    GW --> AUTH_MOD
    GW --> USER_MOD
    GW --> TASK_MOD
    GW --> DEP_MOD
    GW --> REPORT_MOD
    TASK_MOD --> HIST_MOD
    TASK_MOD --> DEP_MOD

    AUTH_MOD --> DB
    USER_MOD --> DB
    TASK_MOD --> DB
    DEP_MOD --> DB
    REPORT_MOD --> DB
    REPORT_MOD --> CACHE
    HIST_MOD --> DB

    API --> KV
    MI --> KV
    API --> AI
    GHA --> ACR
    ACR --> AppTier
```

### 2.3 Key Design Decisions

| Decision | Rationale | BRD Reference |
|---|---|---|
| Layered monolith over microservices | Team size 2–50 (A-002); single project scope (A-005); avoids operational overhead | BR-NF-001, A-002 |
| Node.js + TypeScript | Strong async I/O for API workloads; TypeScript enforces modular contracts; large Azure SDK ecosystem | BR-NF-001, IS-008 |
| PostgreSQL as primary database | Relational integrity enforces dependency and assignment rules (BR-F-005, BR-R-006); full ACID compliance for audit log (BR-F-008) | BR-F-005, BR-F-008 |
| JWT stateless authentication | A-001 requires authenticated-only access; stateless tokens suit horizontal scaling; no session store dependency | A-001, BR-NF-005 |
| Redis cache for reporting | Progress summary (BR-F-013) is read-heavy; caching prevents full table scans on every request; invalidated on task mutations | BR-F-013, BR-NF-005 |
| Azure App Service (containerised) | Azure deployment constraint; managed TLS, auto-scaling, deployment slots for zero-downtime releases | IS-011, BR-NF-004 |

---

## 3. Technology Stack Recommendations

| Layer | Technology | Version | Justification | BRD Reference |
|---|---|---|---|---|
| Runtime | Node.js | 20 LTS | Long-term support; native async model suits REST APIs; Azure App Service has first-class Node.js support | IS-008 |
| Language | TypeScript | 5.x | Static typing enforces module boundaries; reduces runtime errors in dependency logic | BR-NF-001, BR-NF-002 |
| API Framework | Express.js | 4.x | Minimal overhead; well-understood middleware model; large ecosystem for auth, validation, rate-limiting | BR-NF-003 |
| ORM | Prisma | 5.x | Type-safe database access; migration system for schema evolution; prevents SQL injection by design | BR-F-001, OWASP A03 |
| Database | Azure Database for PostgreSQL Flexible Server | 16 | Managed service; ACID transactions; FK constraints enforce BR-R-006; JSONB for extensibility | BR-F-001 – BR-F-013 |
| Cache | Azure Cache for Redis | 7.x | In-memory cache for reporting aggregates; supports cache invalidation patterns | BR-F-013, BR-NF-005 |
| Authentication | JWT (jsonwebtoken) + bcrypt | JWT 9.x | Stateless; portable across app instances; bcrypt for secure password hashing | A-001, OWASP A07 |
| Input Validation | Zod | 3.x | Schema-first validation at API boundaries; integrates with TypeScript type system | BR-F-001, OWASP A03 |
| API Documentation | Swagger/OpenAPI 3.0 (swagger-ui-express) | 3.x | Auto-served documentation; fulfils BR-NF-003; developer onboarding (BR-NF-006) | BR-NF-003, D-003 |
| Testing | Jest + Supertest | Jest 29.x | Industry-standard unit/integration testing; coverage reports for BR-NF-002 | BR-NF-002 |
| Container | Docker | 24.x | Consistent deployment artefact; required for Azure Container Registry push | IS-011 |
| Container Registry | Azure Container Registry | – | Native Azure integration; private registry for production images | IS-011 |
| Hosting | Azure App Service (Linux, B2 → P1v3) | – | Azure deployment constraint; managed TLS; deployment slots | IS-011 |
| Secrets Management | Azure Key Vault | – | Database credentials, JWT secret never in code or environment files | OWASP A02 |
| Observability | Azure Application Insights | – | Distributed tracing, request telemetry, alerting | OWASP A09 |
| CI/CD | GitHub Actions | – | Free for public repos; native Azure deployment actions; integrates with ACR | BR-NF-004 |

---

## 4. Data Architecture

### 4.1 Entity-Relationship Diagram

```mermaid
erDiagram
    USERS {
        uuid id PK
        varchar email UK
        varchar password_hash
        varchar full_name
        varchar role
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    TASKS {
        uuid id PK
        varchar task_ref UK
        varchar title
        text description
        varchar priority
        varchar status
        uuid assigned_to FK
        uuid created_by FK
        date due_date
        timestamp created_at
        timestamp updated_at
    }

    TASK_DEPENDENCIES {
        uuid id PK
        uuid task_id FK
        uuid depends_on_task_id FK
        timestamp created_at
    }

    TASK_STATUS_HISTORY {
        uuid id PK
        uuid task_id FK
        varchar previous_status
        varchar new_status
        uuid changed_by FK
        timestamp changed_at
        text change_note
    }

    TASK_ASSIGNMENTS {
        uuid id PK
        uuid task_id FK
        uuid assigned_to FK
        uuid assigned_by FK
        timestamp assigned_at
    }

    USERS ||--o{ TASKS : "creates"
    USERS ||--o{ TASKS : "assigned_to"
    USERS ||--o{ TASK_STATUS_HISTORY : "changes"
    USERS ||--o{ TASK_ASSIGNMENTS : "assigns"
    USERS ||--o{ TASK_ASSIGNMENTS : "receives"
    TASKS ||--o{ TASK_DEPENDENCIES : "has_dependencies"
    TASKS ||--o{ TASK_DEPENDENCIES : "is_dependency_of"
    TASKS ||--o{ TASK_STATUS_HISTORY : "has_history"
    TASKS ||--o{ TASK_ASSIGNMENTS : "has_assignments"
```

### 4.2 Core Entities

#### USERS
Central user registry fulfilling BR-R-006 (tasks assigned only to registered members) and A-001 (authenticated access only).
- `role` enum: `admin`, `team_lead`, `developer`, `viewer`
- `is_active` flag supports soft-delete without losing FK integrity in history tables
- Unique constraint on `email` prevents duplicate registrations

#### TASKS
Primary domain entity. Fulfils BR-F-001 and BR-F-002.
- `task_ref` is the human-readable unique ID (e.g., `T-001`), auto-generated by a database sequence trigger (BR-F-002, BR-R-001)
- `priority` enum: `LOW`, `MEDIUM`, `HIGH` (BR-R-003)
- `status` enum: `TODO`, `IN_PROGRESS`, `BLOCKED`, `COMPLETED` (BR-R-002)
- `assigned_to` FK → USERS enforces BR-R-006

#### TASK_DEPENDENCIES
Captures directed dependency relationships. Fulfils BR-F-005.
- Composite unique constraint on `(task_id, depends_on_task_id)` prevents duplicate edges
- Circular dependency detection is enforced at the application layer using depth-first search before inserting a new row (BR-R-005)

#### TASK_STATUS_HISTORY
Immutable audit log. Fulfils BR-F-008 and BR-R-007.
- Rows are append-only; no UPDATE or DELETE allowed on this table (enforced by application layer)
- Indexed on `(task_id, changed_at DESC)` for efficient chronological retrieval

#### TASK_ASSIGNMENTS
Tracks full assignment history. Fulfils BR-F-004 (reassignment recording).
- The current assignment is identified by the most recent row for a given `task_id`
- Provides full history of who assigned whom and when

### 4.3 Data Flow Diagram

```mermaid
graph LR
    subgraph API["API Layer"]
        EP[REST Endpoint]
        VAL[Zod Validator]
        BL[Business Logic]
    end

    subgraph DB["PostgreSQL"]
        TASKS_T[tasks]
        DEPS_T[task_dependencies]
        HIST_T[task_status_history]
        ASSIGN_T[task_assignments]
        USERS_T[users]
    end

    REDIS[(Redis Cache)]

    EP --> VAL
    VAL --> BL

    BL -->|"Write task"| TASKS_T
    BL -->|"Check circular deps"| DEPS_T
    BL -->|"Write dependency"| DEPS_T
    BL -->|"Append log entry"| HIST_T
    BL -->|"Write assignment"| ASSIGN_T
    BL -->|"Validate user exists"| USERS_T

    BL -->|"Read progress summary"| REDIS
    TASKS_T -->|"Cache miss: aggregate"| REDIS
    BL -->|"Invalidate on mutation"| REDIS
```

---

## 5. API Design

### 5.1 Base URL Convention & Versioning

```
https://<host>/api/v1/
```

- All routes are prefixed with `/api/v1/` to support future breaking-change versioning
- Version is embedded in the URL path (not header) for simplicity and cacheability
- Content-Type: `application/json` for all request and response bodies

### 5.2 Authentication & Authorization

- **Mechanism**: JWT Bearer tokens issued on login, signed with HS256 using a secret stored in Azure Key Vault
- **Token lifetime**: Access token 15 minutes; Refresh token 7 days (rotated on each use)
- **Authorization model**: Role-Based Access Control (RBAC)

| Role | Permissions |
|---|---|
| `admin` | Full CRUD on all resources; user management |
| `team_lead` | Full CRUD on tasks; read users; cannot manage users |
| `developer` | Create/update own tasks; update assigned task status; read all tasks |
| `viewer` | Read-only access to tasks and reports |

### 5.3 Endpoint Catalogue

#### Authentication (BR-F-001, A-001)

| Method | Path | Purpose | Request Body | Response |
|---|---|---|---|---|
| POST | `/api/v1/auth/login` | Authenticate user, issue tokens | `{ email, password }` | `{ accessToken, refreshToken, user }` |
| POST | `/api/v1/auth/refresh` | Rotate refresh token | `{ refreshToken }` | `{ accessToken, refreshToken }` |
| POST | `/api/v1/auth/logout` | Invalidate refresh token | `{ refreshToken }` | `204 No Content` |
| GET | `/api/v1/auth/me` | Get current user profile | – | `{ id, email, fullName, role }` |

#### User Management (BR-F-003, BR-F-004, BR-R-006, D-001)

| Method | Path | Purpose | Request Body | Response |
|---|---|---|---|---|
| GET | `/api/v1/users` | List all active users | – | `[ { id, email, fullName, role } ]` |
| GET | `/api/v1/users/:id` | Get single user | – | `{ id, email, fullName, role, createdAt }` |
| POST | `/api/v1/users` | Create new user (admin only) | `{ email, password, fullName, role }` | `201 { id, email, fullName, role }` |
| PUT | `/api/v1/users/:id` | Update user details (admin only) | `{ fullName?, role?, isActive? }` | `{ id, email, fullName, role }` |
| DELETE | `/api/v1/users/:id` | Soft-delete user (admin only) | – | `204 No Content` |

#### Task Management (BR-F-001 – BR-F-012)

| Method | Path | Purpose | Request Body | Response |
|---|---|---|---|---|
| GET | `/api/v1/tasks` | List/filter tasks | Query: `status`, `priority`, `assignedTo`, `dueBefore` | `{ data: [...tasks], total, page, pageSize }` |
| POST | `/api/v1/tasks` | Create a new task | `{ title, description, priority, assignedTo, dueDate }` | `201 { id, taskRef, title, … }` |
| GET | `/api/v1/tasks/:id` | Get task detail | – | `{ id, taskRef, title, description, priority, status, assignedTo, dueDate, createdAt, updatedAt }` |
| PUT | `/api/v1/tasks/:id` | Update task (title, description, priority, dueDate) | `{ title?, description?, priority?, dueDate? }` | `{ id, …updated fields }` |
| DELETE | `/api/v1/tasks/:id` | Delete task (admin / team_lead only) | – | `204 No Content` |
| PATCH | `/api/v1/tasks/:id/status` | Update task status | `{ status, note? }` | `{ id, status, updatedAt }` |
| GET | `/api/v1/tasks/:id/history` | Retrieve status change history | – | `[ { previousStatus, newStatus, changedBy, changedAt, note } ]` |

#### Task Assignment (BR-F-003, BR-F-004)

| Method | Path | Purpose | Request Body | Response |
|---|---|---|---|---|
| POST | `/api/v1/tasks/:id/assign` | Assign or reassign task | `{ userId }` | `{ taskId, assignedTo, assignedBy, assignedAt }` |
| GET | `/api/v1/tasks/:id/assignments` | Full assignment history | – | `[ { assignedTo, assignedBy, assignedAt } ]` |

#### Task Dependencies (BR-F-005, BR-F-006, BR-R-004, BR-R-005)

| Method | Path | Purpose | Request Body | Response |
|---|---|---|---|---|
| GET | `/api/v1/tasks/:id/dependencies` | List dependencies for task | – | `[ { dependsOnTaskId, taskRef, title, status } ]` |
| POST | `/api/v1/tasks/:id/dependencies` | Add a dependency | `{ dependsOnTaskId }` | `201 { taskId, dependsOnTaskId }` |
| DELETE | `/api/v1/tasks/:id/dependencies/:depId` | Remove a dependency | – | `204 No Content` |

#### Reporting (BR-F-013, BO-003)

| Method | Path | Purpose | Request Body | Response |
|---|---|---|---|---|
| GET | `/api/v1/reports/progress` | Project progress summary | – | `{ total, completed, inProgress, blocked, todo, generatedAt }` |
| GET | `/api/v1/reports/workload` | Tasks per user | – | `[ { userId, fullName, total, byStatus: { todo, inProgress, blocked, completed } } ]` |

### 5.4 Standard Error Response Schema

All error responses follow this structure to ensure consistent client handling:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable description of the error",
    "details": [
      { "field": "dueDate", "message": "Must be a future date" }
    ],
    "requestId": "uuid-v4-trace-id",
    "timestamp": "2026-03-25T10:00:00.000Z"
  }
}
```

| HTTP Status | Error Code | Scenario |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Input fails schema validation (Zod) |
| 401 | `UNAUTHORIZED` | Missing or expired JWT |
| 403 | `FORBIDDEN` | Valid JWT but insufficient role |
| 404 | `NOT_FOUND` | Resource does not exist |
| 409 | `CONFLICT` | Circular dependency detected; duplicate task ref |
| 422 | `BUSINESS_RULE_VIOLATION` | BR-R-008 (past due date); BR-R-002 (invalid status) |
| 429 | `RATE_LIMIT_EXCEEDED` | Too many requests from single IP |
| 500 | `INTERNAL_ERROR` | Unexpected server error |

---

## 6. Security Architecture

### 6.1 Authentication Mechanism

- Passwords hashed with **bcrypt** (cost factor ≥ 12) before storage; plaintext never persisted (OWASP A07)
- JWT signed with HS256; secret stored in **Azure Key Vault** and loaded at runtime via Managed Identity (OWASP A02)
- Refresh tokens stored server-side in the database (hashed); revocable on logout (OWASP A07)
- HTTPS enforced at the Azure App Service level with TLS 1.2 minimum; HTTP redirected to HTTPS (OWASP A02)

### 6.2 Authorization Model (RBAC)

Role enforcement is applied at the **route middleware** level before reaching business logic:

```
Request → JWT Verification → Role Guard Middleware → Route Handler → Business Logic
```

- Middleware extracts `role` from the verified JWT payload
- Each route declares a minimum required role; unauthorized requests receive `403 FORBIDDEN`
- Ownership checks are applied for developer-scoped mutations (e.g., a developer cannot update tasks assigned to others)

### 6.3 OWASP Top 10 Mitigations

| OWASP ID | Threat | Mitigation |
|---|---|---|
| A01 — Broken Access Control | Unauthorised task access or modification | RBAC middleware on all routes; ownership checks for developer role; soft-delete only (no hard data removal by non-admins) |
| A02 — Cryptographic Failures | Database credentials or JWT secret exposure | All secrets in Azure Key Vault; TLS 1.2+ enforced; bcrypt for password storage; no sensitive data in logs |
| A03 — Injection | SQL injection via task title/description fields | Prisma ORM uses parameterised queries exclusively; Zod whitelists input types and lengths; raw SQL forbidden |
| A04 — Insecure Design | Circular dependency deadlock; invalid status transitions | Circular dependency DFS check before DB insert (BR-R-005); status transition whitelist enforced in application logic |
| A05 — Security Misconfiguration | Exposed Swagger UI in production; default ports | Swagger UI disabled in `NODE_ENV=production`; environment-specific config via Key Vault; Docker image runs as non-root user |
| A06 — Vulnerable & Outdated Components | Known CVEs in npm dependencies | Dependabot alerts enabled on GitHub; `npm audit` run in CI pipeline; fail build on high/critical CVEs |
| A07 — Identification & Authentication Failures | Brute force on `/auth/login`; weak passwords | Rate limiting (10 req/min per IP) on auth endpoints; minimum password length 12 chars enforced by Zod; refresh token rotation |
| A08 — Software & Data Integrity Failures | Tampered Docker image; compromised CI artefact | Docker images signed via Azure Container Registry; CI pipeline only deploys from protected `main` branch |
| A09 — Security Logging & Monitoring Failures | Undetected breaches; no audit trail | All auth events and status changes logged to Azure Application Insights; task status history table is append-only (BR-F-008, BR-R-007); alerting on 4xx/5xx spikes |
| A10 — Server-Side Request Forgery (SSRF) | SSRF via user-supplied URLs | No user-supplied URLs are fetched server-side in this system; all external calls (future integrations) go through validated integration layer |

### 6.4 Data Protection

| Concern | Approach |
|---|---|
| Data at rest | Azure Database for PostgreSQL uses transparent data encryption (ADE) with Azure-managed keys |
| Data in transit | TLS 1.2+ enforced on all connections; PostgreSQL SSL mode `require` |
| PII in logs | `email` and `fullName` are masked in application logs; only `userId` (UUID) is logged |
| Secrets rotation | Azure Key Vault with 90-day secret rotation policy; zero-downtime rotation via Key Vault versioning |

---

## 7. Integration Points

The initial release (per OS-001) does not include third-party integrations. The following integration points are designed for future extensibility:

| Integration | Purpose | Protocol | Status |
|---|---|---|---|
| Azure Active Directory (Entra ID) | Optional SSO / enterprise identity federation | OAuth2 / OIDC | Future (v2) |
| Email notifications (SendGrid / Azure Communication Services) | Notify assignees of task changes | HTTPS / REST | Future (v2) |
| Microsoft Teams webhooks | Manager alerts on blocked tasks | Incoming Webhook HTTPS | Future (v2) |
| Jira / GitHub Issues | Two-way task sync | REST (OS-001 deferred) | Out of Scope |

All future integrations will communicate asynchronously via a message queue (Azure Service Bus) to avoid coupling the core API latency to external service availability.

---

## 8. Infrastructure & Deployment Architecture

### 8.1 Target Azure Environment

| Resource | Azure Service | Tier | Notes |
|---|---|---|---|
| Application hosting | Azure App Service (Linux) | B2 (dev), P1v3 (prod) | Auto-scale to P2v3 under load |
| Database | Azure Database for PostgreSQL Flexible Server | Standard_D2s_v3 | Zone-redundant HA for prod |
| Cache | Azure Cache for Redis | C1 Basic (dev), C2 Standard (prod) | Standard tier for HA replica |
| Container registry | Azure Container Registry | Basic | Geo-replicated in prod |
| Secrets | Azure Key Vault | Standard | 1 vault per environment |
| Observability | Azure Application Insights + Log Analytics | Pay-as-you-go | 90-day retention |
| DNS / TLS | Azure App Service Managed Certificate | – | Auto-renewed Let's Encrypt |

### 8.2 Container Strategy

```mermaid
graph LR
    SRC[Source Code\nGitHub] -->|push main| GHA[GitHub Actions]
    GHA -->|docker build| IMG[Docker Image]
    IMG -->|docker push| ACR[Azure Container\nRegistry]
    ACR -->|az webapp deploy| SLOT[App Service\nStaging Slot]
    SLOT -->|swap after smoke test| PROD[App Service\nProduction Slot]
```

- The application is packaged as a single Docker image (multi-stage build: `node:20-alpine` base)
- Non-root user in Dockerfile (security hardening, OWASP A05)
- Image tagged with Git SHA for full traceability
- Staging slot used for zero-downtime slot swaps

### 8.3 CI/CD Pipeline Architecture

Fulfils BR-NF-004 (pipeline builds and runs tests automatically on every push to `main`).

```mermaid
graph TD
    PUSH[Developer Push\nor Pull Request] --> CI_START

    subgraph CI["GitHub Actions — CI (runs on every push)"]
        CI_START[Checkout Code] --> INSTALL[npm ci]
        INSTALL --> LINT[ESLint + TypeScript Check]
        LINT --> TEST[Jest Unit Tests\nwith Coverage Report]
        TEST --> AUDIT[npm audit\nFail on HIGH/CRITICAL CVE]
        AUDIT --> BUILD[tsc build\nDocker Build Multi-Stage]
    end

    subgraph CD["GitHub Actions — CD (main branch only)"]
        BUILD --> PUSH_ACR[Push Image\nto Azure Container Registry]
        PUSH_ACR --> DEPLOY_STAGING[Deploy to\nApp Service Staging Slot]
        DEPLOY_STAGING --> SMOKE[Smoke Test\nGET /api/v1/health]
        SMOKE -->|Pass| SWAP[Slot Swap\nStaging → Production]
        SMOKE -->|Fail| ROLLBACK[Auto-Rollback\nAlert via GitHub]
    end

    TEST -->|Coverage < 80%| FAIL[Pipeline Fails\nMerge Blocked]
```

**Pipeline Gate Rules** (BR-NF-004):
- Any failing unit test blocks merge to `main`
- Code coverage below 80% blocks merge (BR-NF-002)
- `npm audit` HIGH/CRITICAL CVE blocks merge (OWASP A06)
- Full pipeline must complete within 10 minutes (BR-NF-004)

---

## 9. Performance & Scalability Design

### 9.1 Caching Strategy

Targets BR-NF-005 (≤ 2 seconds for up to 10,000 tasks).

| Endpoint | Cache Key | TTL | Invalidation Trigger |
|---|---|---|---|
| `GET /api/v1/reports/progress` | `report:progress` | 30 seconds | Any `PATCH /tasks/:id/status` or `POST /tasks` |
| `GET /api/v1/reports/workload` | `report:workload` | 60 seconds | Any task assignment change |
| `GET /api/v1/users` | `users:list` | 5 minutes | `POST/PUT/DELETE /users` |

Task listing endpoints (`GET /api/v1/tasks`) are **not cached** — they accept dynamic filter parameters and must always return current data for dependency-blocking accuracy.

### 9.2 Database Indexing Approach

| Table | Index | Type | Justification |
|---|---|---|---|
| `tasks` | `(status)` | B-tree | BR-F-009: filter by status |
| `tasks` | `(priority)` | B-tree | BR-F-010: filter by priority |
| `tasks` | `(assigned_to)` | B-tree | BR-F-011: filter by user |
| `tasks` | `(due_date)` | B-tree | BR-F-012: filter by due date |
| `tasks` | `(status, priority, assigned_to)` | Composite B-tree | Combined filter queries |
| `task_status_history` | `(task_id, changed_at DESC)` | B-tree | BR-F-008 history retrieval |
| `task_dependencies` | `(task_id)`, `(depends_on_task_id)` | B-tree | BR-F-005 dependency lookups and blocking detection |

### 9.3 Horizontal Scaling Plan

- Azure App Service auto-scale rule: scale out at CPU > 70% for 5 minutes; scale in at CPU < 30%
- Application is stateless (JWT, no server-side session); all instances share the same PostgreSQL and Redis
- PostgreSQL read replicas can be added for reporting queries without application code changes (Prisma supports read replica routing)
- Redis cluster mode available in Azure Cache for Redis Standard/Premium tiers for cache scaling

---

## 10. Technical Risks & Mitigations

| Risk | Probability | Impact | Mitigation | BRD Reference |
|---|---|---|---|---|
| Circular dependency detection adds latency on large graphs | Low | Medium | DFS with visited set is O(V+E); acceptable for 10,000 tasks. Add async graph analysis job if depth > 50 | BR-F-005, BR-R-005 |
| Redis cache staleness causes incorrect progress summary | Low | Medium | Short TTL (30 s) + write-through invalidation on mutations | BR-F-013 |
| PostgreSQL connection pool exhaustion under load | Low | High | Use PgBouncer connection pooler (built into Azure Flexible Server); configure Prisma pool size per App Service instance | BR-NF-005 |
| JWT secret rotation requires coordinated restart | Low | High | Store versioned secrets in Key Vault; support multi-key validation during rotation window | A-001, OWASP A02 |
| npm dependency CVE blocks CI pipeline unexpectedly | Medium | Medium | Dependabot weekly PRs; maintain locked `package-lock.json`; `npm audit --audit-level=high` only | OWASP A06, BR-NF-004 |
| Azure App Service cold-start on B2 tier | Medium | Low | Keep-alive probe via Application Insights availability test; upgrade to P1v3 for production | BR-NF-005 |
| Prisma migration fails on production DB during CD | Low | High | Run `prisma migrate deploy` as pre-slot-swap step; migrations are additive-only (no destructive changes in initial release) | IS-011 |

---

## 11. Non-Functional Requirements Traceability

| BRD NFR ID | Requirement | Technical Decision | Implementation Detail |
|---|---|---|---|
| BR-NF-001 | Modular architecture; separated concerns | Layered monolith with distinct modules: `auth`, `users`, `tasks`, `dependencies`, `history`, `reports` | Each module has its own router, service, and type definitions; cross-module access only via service interfaces, never direct DB access from another module |
| BR-NF-002 | 80%+ unit test coverage for core business logic | Jest + Supertest; coverage threshold enforced in CI | `jest.config.ts` sets `coverageThreshold: { global: { lines: 80 } }`; CI pipeline fails if threshold not met |
| BR-NF-003 | API documentation for all endpoints | OpenAPI 3.0 via swagger-ui-express; served at `/api/docs` in non-production | All routes annotated with JSDoc OpenAPI comments; auto-generated spec validated on each CI run |
| BR-NF-004 | CI pipeline builds and runs tests automatically; failing test blocks merge | GitHub Actions workflow triggers on push to any branch and on PRs to `main` | Branch protection rule: require status checks `CI / test` and `CI / build` to pass before merge |
| BR-NF-005 | Task retrieval < 2 seconds for ≤ 10,000 tasks | Composite B-tree indexes; Redis cache for aggregates; Prisma connection pooling | Pagination enforced (default 50, max 100 per page) to bound query scan size; `EXPLAIN ANALYZE` included in PR checklist |
| BR-NF-006 | New user can operate system within 15 minutes | Swagger UI with live try-it-out; clear error messages with `details` array | Error responses include field-level messages from Zod validation; Swagger UI served at `/api/docs` |

---

*Document end — all sections complete. This TSD is the authoritative reference for API implementation, database schema creation, infrastructure provisioning, and test planning for the Intelligent Task Management System v1.0.*
