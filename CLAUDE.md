# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Project

**BINA** is an AI-powered construction platform for engineers. They upload an architectural drawing. AI extracts the building elements, and the engineer verifies them through a clarification loop. The system then computes material quantities (BOQ), cost (EGP), embodied carbon and tile waste, compares material alternatives, explains every number, and exports branded reports.

- **Full functional spec:** [`docs/FEATURES.md`](docs/FEATURES.md) (9 features). Read the relevant section before implementing a module.
- **Our scope: the backend only** (Spring Boot API + database). The Angular frontend and the Python AI models are built by others.
  - The backend **integrates with** the AI service. It never implements detection or OCR itself. Use a client interface (e.g. `AiAnalysisClient`) with a **stub implementation**, so that the whole pipeline can be developed and tested before the real AI service exists.
  - Deliver data the frontend needs to render, such as overlay geometry, tile layout geometry and chart data, as JSON. The backend does no UI rendering, except for the PDF/Excel exports.

### Data pipeline (the core of the domain)

```
Project
 └─ Drawing (upload → validate → preprocess → canvas)                    [F1]
     └─ Analysis job → draft Semantic Model → clarifications → APPROVED   [F2]
         = Verified Semantic Model (rooms, walls, openings, …)
            ├─ Quantity Takeoff: element quantities → BOQ                 [F3]
            │    ├─ Cost Estimate (prices + overrides + additional %)     [F4]
            │    └─ Embodied Carbon (carbon factors, unit checks)        [F5]
            ├─ Tile Waste Optimization (per room)                         [F6]
            └─ What-If Scenarios (alternative material, re-runs F3–F6)    [F7]
 Every computed value → Calculation Trace                                  [F8]
 Reports & Export (sections + company branding → PDF/Excel)                [F9]
```

**Domain rules to preserve**
- Takeoff only runs on an **approved** semantic model. Approval locks it; changing it again creates a new version.
- If something upstream changes (the model is re-approved, or a BOQ line or price is edited), the downstream results become **stale**. Mark them stale and recalculate; never show outdated numbers silently.
- Scenarios never modify the original project data.
- Every calculation stores a trace (inputs, formula, parameters, intermediate values, result, units, data source). This is infrastructure, not an afterthought; see F8.
- Unit mismatches (for example, a BOQ unit vs. the carbon factor unit) are **flagged for review**, never force-calculated.
- Money: `BigDecimal`, currency EGP by default. Quantities: `BigDecimal` with explicit units.

## Repository Layout

```
backend/         Spring Boot API (our work)
frontend/        Angular app (not our scope)
ai/              AI / ML service, Python (not our scope; we integrate with it)
docs/            FEATURES.md (the functional spec)
infrastructure/  Docker Compose (MySQL + backend), .env files
.github/workflows/backend-ci.yml   CI: build, test, Docker build, smoke test
```

## Tech Stack

- Java 21, Spring Boot 4.1 (`spring-boot-starter-webmvc`), Maven (wrapper included)
- Spring Data JPA + MySQL 8.4, schema managed by **Flyway** (`ddl-auto=validate`)
- Lombok, MapStruct (`componentModel = "spring"`), Jakarta Validation
- Actuator (`/actuator/health` is used by the CI smoke test)
- Tests: JUnit 5 + Testcontainers (MySQL 8.4)

## Commands

Run these from `backend/` unless noted otherwise.

```bash
# Full stack (from the repo root)
docker compose -f infrastructure/compose.yaml up -d --build
docker compose -f infrastructure/compose.yaml up -d mysql   # DB only

# Run the backend locally (needs DB_PASSWORD = MYSQL_PASSWORD and JWT_SECRET from infrastructure/.env)
./mvnw spring-boot:run

# Build + test
./mvnw clean verify
./mvnw test -Dtest=ProjectRepositoryTest
```

- Ports: backend `8080`, MySQL `3307` on the host (`3306` inside Docker).
- `ProjectRepositoryTest` starts its own MySQL through Testcontainers, so Docker must be running.
- `BackendApplicationTests` uses `application.properties`, so it needs the local DB and `DB_PASSWORD`.
- Never run `docker compose down -v`: it deletes the local DB volume.

## Backend Architecture

Code is organized **by  layer**, with one top-level package per layer for the whole app (base package `backend`). Do **not** create per-feature folders or extra `dto`/`service` packages: put new classes in the existing layer package.

```
backend/
  controller/   @RestController classes, request/response DTOs only
  dto/          XxxRequestDto (validated) / XxxResponseDto
  entity/       JPA entities + enums
  mapper/       MapStruct interfaces
  repository/   JpaRepository, JPQL @Query for search/filter
  service/      all @Service classes incl. JwtService, DatabaseUserDetailsService; throws ApiException(ErrorCode.XXX)
  security/     JwtAuthenticationFilter, JwtProperties, AuthenticatedUser, AccessToken
  exception/    ErrorCode, ApiException (+ subclasses like InvalidRefreshTokenException), GlobalExceptionHandler
  config/       all @Configuration classes + properties (SecurityConfig, ClockConfig, StorageConfig, StorageProperties)
```

Tests mirror the same packages (`src/test/java/backend/controller`, `.../repository`, …).

### Projects module (`/projects`) — implemented

| Method | Path | Action |
|---|---|---|
| POST | `/projects` | create (201) |
| GET | `/projects?search=&status=&page=&size=&sort=` | paged list (`PageResponseDto`), search name/city/client, filter by status, default `createdAt,desc`, size 20 (max 100) |
| GET | `/projects/{id}` | get one |
| PUT | `/projects/{id}` | full update |
| PATCH | `/projects/{id}/archive` | archive (idempotent) |
| PATCH | `/projects/{id}/status?status=` | change status |
| POST | `/projects/{id}/duplicate` | copy as `"<name> (Copy)"` with status DRAFT (201) |
| DELETE | `/projects/{id}` | delete (204) |

`ProjectStatus`: `DRAFT`, `IN_PROGRESS`, `COMPLETED`, `ARCHIVED` (default `DRAFT`).
`createdAt` and `updatedAt` are set by `@PrePersist` / `@PreUpdate`.

**Ownership** ✅: every project has an `owner` (`owner_id` → `users`, `ON DELETE CASCADE`), set from the logged-in user on create and kept on duplicate. Every service method takes `ownerId` and loads projects with `findByIdAndOwnerId`; another user's project returns **404 `PROJECT_NOT_FOUND`** (never 403, so IDs don't leak). Sorting is allowed only on the properties in `ProjectService.SORTABLE_PROPERTIES`; anything else returns 400 `INVALID_SORT_PROPERTY`.

## API Roadmap

Phases are ordered by dependency. **Phase 2 (reference data) can be built in parallel with Phases 3–4.** When you implement an endpoint, mark it ✅.

### Cross-cutting patterns (apply to every phase)

- **Async jobs** (preprocessing, analysis, exports): `POST` returns `202 Accepted` with `{ jobId, status }`; the client polls `GET` (SSE later). Statuses: `QUEUED`, `RUNNING`, `SUCCEEDED`, `FAILED`.
- **Calculation traces**: every computed value in a response carries a `traceId`; `GET /calculations/{traceId}` returns the breakdown.
- **Lists** ✅: Spring `Pageable` (`page`, `size`, `sort`) wrapped in `PageResponseDto` (`content`, `page`, `size`, `totalElements`, `totalPages`); never return Spring's `Page` directly. Whitelist sortable properties with `SortValidator.requireSortable`.
- **Errors** ✅: `GlobalExceptionHandler` returns every error as RFC 7807 `ProblemDetail` (`application/problem+json`) with a stable `code` property; validation errors add `errors: [{field, message}]`. To raise a business error, add a constant to `ErrorCode` (status + default message) and `throw new ApiException(ErrorCode.X)`. Never use `ResponseStatusException`. Spring MVC errors get the HTTP status name as code (`BAD_REQUEST`, `NOT_FOUND`, `METHOD_NOT_ALLOWED`, ...); 401/403 from the security filter chain go through the same handler (`UNAUTHORIZED`, `FORBIDDEN`). Unexpected exceptions are logged and return `INTERNAL_ERROR` without internal details. Planned codes: `UNIT_MISMATCH`, `MODEL_NOT_APPROVED`.
- **Authorization**: every `/projects/{id}/…` route checks ownership or membership (load through the owner, 404 if not theirs).
- **i18n/RTL**: the UI is Arabic and English, so return error codes plus localized messages based on `Accept-Language`.

---

### Phase 0: Foundations (no business endpoints)
- ✅ Global exception handler + `ProblemDetail`
- ✅ Pagination/sorting
- One URL prefix everywhere (decide on `/api/...` vs. none)
- ✅ File storage abstraction: `FileStorage` + `LocalFileStorage` (local disk). S3-compatible/MinIO implementation later; logos and exports will reuse it
- Generic **async job** entity/service
- **Calculation trace** model + service (`CalculationTrace` with ordered steps), used from Phase 5 onward
- `AiAnalysisClient` interface + stub

### Phase 1: Auth, users, projects
| Method | Path | Purpose | Status |
|---|---|---|---|
| POST | `/auth/register` | create account (201, returns user) | ✅ |
| POST | `/auth/login` | email + password → access JWT + refresh token | ✅ |
| POST | `/auth/refresh` | rotate refresh token (reuse of a rotated token revokes all sessions) | ✅ |
| POST | `/auth/logout` | revoke refresh token (204) | ✅ |
| GET | `/users/me` | current user | ✅ |
| PATCH | `/users/me` | profile, avatar | planned |
| POST | `/auth/forgot-password` · `/auth/reset-password` | password reset via token (needs email sending) | planned |

**Auth design** (`backend.security`, `backend.config.SecurityConfig`, and `AuthService`/`RefreshTokenService`/`JwtService` in `backend.service`): stateless Spring Security with a custom `JwtAuthenticationFilter` (no OAuth2 / resource-server). Tokens are created and verified with **jjwt** in `JwtService`. Access tokens are HS256 JWTs (15 min) signed with `JWT_SECRET` (≥ 32 bytes); `sub` = user id, plus `email` and `role` claims → `ROLE_*` authority. Refresh tokens are random 32-byte values stored only as SHA-256 hashes in `refresh_tokens` (7 days, rotated on every use). In controllers, get the current user with `@AuthenticationPrincipal AuthenticatedUser currentUser` → `currentUser.getId()`. Public routes are listed in `SecurityConfig`; everything else requires a Bearer token (otherwise 401). HTTP Basic is disabled. Tests get a JWT secret from the surefire config in `pom.xml`.

**Projects gaps** vs. the plan: `PATCH /projects/{id}` (partial update; currently `PUT`); `POST /projects/{id}/archive` + `/restore` (currently `PATCH …/archive`, no restore).

**Members** (optional, if teams are in scope): `GET/POST /projects/{id}/members`, `PATCH/DELETE /projects/{id}/members/{userId}`.

### Phase 2: Reference data / catalog ✅ (read-only; seeded through Flyway)
This is the "internal databases" that F3–F7 depend on. Tables in `V7__create_reference_data.sql`, sample data in `V8__seed_reference_data.sql` (every row's source says *sample / to be verified*). Change the data with **new** migrations, never by editing V8.

| Method | Path | Purpose | Status |
|---|---|---|---|
| GET | `/materials?category=&search=&page=&size=&sort=` | paged active materials, search name/code, default `name,asc`; sortable: name, code, category, unit | ✅ |
| GET | `/materials/{id}` | material + `currentPrice` + `currentCarbonFactor` | ✅ |
| GET | `/materials/{id}/prices` | price history, newest first, `current` flag (F4) | ✅ |
| GET | `/materials/{id}/carbon-factors` | carbon factor history + data source, `current` flag (F5) | ✅ |
| GET | `/materials/{id}/alternatives` | compatible alternatives (F7) | ✅ |
| GET | `/construction-rules?elementType=&classification=` | rules (F3), unpaged | ✅ |
| GET | `/tile-types` | tile sizes + default grout + `rotatable` (F6), unpaged | ✅ |
| POST/PATCH/DELETE | same resources | admin maintenance (`ADMIN` role); deferred until the team decides who maintains the data | planned |

**Reference data rules**
- `materials.code` (e.g. `RED_BRICK`) is the stable identifier; look materials up with `MaterialRepository.findByCode`.
- **Units are explicit everywhere** (`MeasurementUnit`: PIECE, BAG, M, M2, M3, KG, TON, LITER). Prices and carbon factors are stored in the material's unit; alternatives must share the material's unit. `ReferenceDataSeedTest` enforces this.
- **Prices and carbon factors keep history** (`effective_from`). The current one is the newest with `effective_from <= today`; use `MaterialService.findCurrentPrice(materialId, date)` / `findCurrentCarbonFactor(materialId, date)` in F4/F5 and store the id of the row actually used in the trace.
- **Alternatives are directional** (`material_alternatives`, one row per direction, a material can't be its own alternative).
- **Construction rules** = `classification` (the element's label in the verified model, e.g. `BRICK_WALL_25CM`) × `material` × `measure` (AREA/LENGTH/VOLUME/COUNT) × `consumption_rate` (material units per measure unit) × `waste_percent` × `deduct_openings`. One classification has one row per material it consumes. No formulas are stored as text; F3 applies `measure → deduct openings → × rate → × (1 + waste%)` in code.
- `tile_types` is one-to-one with a `TILE` material; `rotatable` is derived (length ≠ width).
- Small fixed lists (rules, tile types) are unpaged; the catalog (`/materials`) is paged. Validate sort fields with `SortValidator.requireSortable`.

### Phase 3: Drawings — upload (F1) ✅ (PDF only, local disk)
| Method | Path | Purpose | Status |
|---|---|---|---|
| POST | `/projects/{projectId}/drawings` | `multipart/form-data`: part `file` + optional fields `floorLevel`, `measurementUnit` (M/CM/MM), `notes` → 201 | ✅ |
| GET | `/projects/{projectId}/drawings?page=&size=&sort=` | paged list, default `createdAt,desc`; sortable: createdAt, originalFileName, sizeBytes, pageCount | ✅ |
| GET | `/drawings/{id}` | metadata: name, size, page count, notes, status | ✅ |
| GET | `/drawings/{id}/file` | download the original file (`Content-Disposition: attachment`, UTF-8 file name) | ✅ |
| DELETE | `/drawings/{id}` | delete the row, then the stored file (204) | ✅ |
| GET | `/drawings/{id}/preview` | processed canvas from the AI service | Phase 4 |

**Drawing rules**
- **PDF only** for the MVP (matches the AI contract v0.2). Checks, in order: empty → `EMPTY_FILE`; size > `bina.storage.max-file-size` (50 MB) → `FILE_TOO_LARGE` (413); extension not `.pdf` or content doesn't start with `%PDF-` → `INVALID_FORMAT`; PDFBox can't open it (damaged, password-protected, 0 pages) → `CORRUPTED_FILE` (422). Spring's multipart limit also maps to `FILE_TOO_LARGE`.
- `pageCount` comes from **Apache PDFBox**; a SHA-256 checksum is stored for every file.
- Files are stored through the `FileStorage` interface (`LocalFileStorage` today, root = `STORAGE_ROOT`, default `./storage`, git-ignored). The DB keeps only metadata + `storage_key` (`drawings/{projectId}/{uuid}.pdf`); the user's file name is **never** used in the path. `LocalFileStorage` rejects keys that escape the root.
- Ownership: drawings are loaded with `findByIdAndProjectOwnerId` → another user's drawing is **404 `DRAWING_NOT_FOUND`**.
- Deleting a drawing or a project deletes the DB rows first, then the files (`DrawingService.deleteStoredFiles` logs and continues if a file can't be removed). Duplicating a project does **not** copy drawings.
- `DrawingStatus` currently has only `UPLOADED`; Phase 4 adds the analysis statuses with a new migration. Preprocessing (deskew, denoise, DPI) is done by the AI service as the first stage of analysis.

### Phase 4: AI analysis, clarification & review (F2)
| Method | Path | Purpose |
|---|---|---|
| POST | `/drawings/{id}/analysis` | start a job with optional context (text; voice note → transcription) → 202 |
| GET | `/analysis/{jobId}` | status/progress |
| GET | `/analysis/{jobId}/model` | semantic model: rooms, walls, openings with geometry, confidence, ambiguous flag |
| GET | `/analysis/{jobId}/review` | original drawing + overlay geometry |
| GET | `/analysis/{jobId}/clarifications` | open questions for low-confidence elements (< 85%) |
| POST | `/analysis/{jobId}/clarifications/{qId}/answer` | answer one → updates the model |
| POST / PATCH / DELETE | `/analysis/{jobId}/elements[/{elementId}]` | manual add / correct / remove |
| GET | `/analysis/{jobId}/history` | resolution log (who changed what, old → new) |
| POST | `/analysis/{jobId}/approve` | lock → **Verified Semantic Model** (blocked while critical ambiguities remain) |
| GET | `/projects/{id}/insights` | the "smart insights" panel |

### Phase 5: Quantity takeoff / BOQ (F3)
| Method | Path | Purpose |
|---|---|---|
| POST | `/projects/{id}/takeoff/generate` | rules × approved model → element quantities + BOQ (with traces) |
| GET | `/projects/{id}/takeoff` | BOQ aggregated by material (`?view=elements` for element-level) |
| PATCH | `/takeoff/items/{itemId}` | manual quantity/unit edit (marks cost/carbon stale) |
| GET | `/projects/{id}/takeoff/export?format=xlsx\|pdf` | export |

### Phase 6: Cost estimation (F4)
| Method | Path | Purpose |
|---|---|---|
| POST | `/projects/{id}/cost/calculate` | BOQ × prices, optional `additionalCostPercent` |
| GET | `/projects/{id}/cost` | per-material cost, price used + source (`AUTO`/`OVERRIDDEN`), subtotal, additional, total |
| PATCH | `/cost/items/{itemId}` | override the unit price for this project |
| DELETE | `/cost/items/{itemId}/override` | revert to the catalog price |

### Phase 7: Sustainability (F5)
| Method | Path | Purpose |
|---|---|---|
| POST | `/projects/{id}/sustainability/calculate` | BOQ × carbon factors |
| GET | `/projects/{id}/sustainability` | carbon per material, total kg CO₂e, **flagged items** (unit mismatch / no factor) |

### Phase 8: Tile waste optimization (F6)
| Method | Path | Purpose |
|---|---|---|
| POST | `/projects/{id}/tile-optimizations` | `{ roomId, tileTypeId \| tile dims, groutMm }` → evaluates corner-start / center / rotated layouts with off-cut reuse |
| GET | `/projects/{id}/tile-optimizations` | list per room |
| GET | `/tile-optimizations/{id}` | variants (tiles, cut tiles, waste m² / %), recommended layout + **layout geometry** for rendering, traces |

This is pure algorithmic backend work (a 2D grid simulation). Unit-test it thoroughly against the spec's example (4.0 × 3.5 m, 60×60 cm, 3 mm).

### Phase 9: What-if scenarios (F7)
| Method | Path | Purpose |
|---|---|---|
| POST | `/projects/{id}/scenarios` | `{ materialId, alternativeMaterialId }` → copy of the affected results, recalculated (original untouched) |
| GET | `/projects/{id}/scenarios` | saved scenarios |
| GET | `/scenarios/{id}` | original vs. alternative: quantity, cost, waste, carbon + deltas + traces |
| DELETE | `/scenarios/{id}` | delete |

Design the F3–F6 calculators as **pure services that take inputs and return results**, so scenarios can reuse them without writing to the project.

### Phase 10: Calculation transparency (F8)
| Method | Path | Purpose |
|---|---|---|
| GET | `/calculations/{traceId}` | formula, inputs, parameters, intermediate steps, result, units, sources |

(The model/service is built in Phase 0, and each calculator records traces as it is built. This phase only exposes and polishes them.)

### Phase 11: Companies, reports & export (F9)
| Method | Path | Purpose |
|---|---|---|
| GET / POST | `/companies` | company/organization profiles |
| PATCH / DELETE | `/companies/{id}` | name, brand colors |
| POST | `/companies/{id}/logo` | upload a logo |
| GET | `/projects/{id}/report` | available sections + assembled data |
| POST | `/projects/{id}/report/preview` | `{ sections[], companyId }` → preview |
| POST | `/projects/{id}/report/export` | `{ sections[], format: PDF\|XLSX, companyId }` → 202 job |
| GET | `/exports/{id}` · `/exports/{id}/download` | status / file |

Sections: summary, BOQ, cost, tile waste, sustainability, what-if comparisons, tracking.

### Phase 12: Tracking, dashboard, notifications, settings
| Method | Path | Purpose |
|---|---|---|
| GET | `/projects/{id}/tracking` | progress by phase/item |
| POST / PATCH | `/projects/{id}/tracking/entries` · `/tracking/entries/{id}` | progress entries |
| GET | `/dashboard/summary` · `/dashboard/recent-projects` · `/dashboard/activity` | aggregates (needs an activity log) |
| GET / PATCH | `/notifications` · `/notifications/{id}/read` | notifications (e.g. "analysis finished", "export ready") |
| GET / PATCH | `/settings` | units, currency, language |

### Open questions
- What is the API contract with the AI service (sync vs. async callback/queue, request/response schema)? Who does preprocessing?
- Is TIFF accepted (the spec is inconsistent)?
- Who maintains reference data (prices, carbon factors, rules)? Real values to replace the V8 samples? How is the first `ADMIN` user created?
- Are teams/members in scope, and are company profiles shared between users?
- Is tracking (in reports and Phase 12) specified anywhere? It isn't in FEATURES.md.

## Conventions

- **Schema changes go through Flyway only.** Add a new file `backend/src/main/resources/db/migration/V<n>__description.sql`. Never edit a migration that has already been applied. The entity must match the schema, or startup fails (`validate`).
- **Before adding code, check the existing packages and reuse them.** Never create a parallel folder for something that already has a home.
- DTO names end with `Dto` (`ProjectRequestDto`, `AuthResponseDto`). DTOs are Lombok classes (`@Getter @Setter`), **never Java records**. Avoid records elsewhere too.
- No code comments; the code should explain itself through clear names and small methods.
- Keep DTO validation (`@Size`, etc.) in sync with the column lengths.
- Entities: `@Getter` on the class, `@Setter` on the mutable fields only (`id` and timestamps have no setters).
- Do not expose entities from controllers; map them with MapStruct.
- Use constructor injection (`private final` + `@RequiredArgsConstructor`) in new code. Existing code still uses `@Autowired` field injection.
- Calculation logic lives in pure, unit-tested services (no repositories or HTTP inside the math).

## Git Workflow

- `main` ← `backend` ← `feature/<name>`. Open PRs into `backend`. Never push directly to `main`.
- Commit messages follow Conventional Commits style (`feat(projects): ...`, `ci: ...`, `docs: ...`).
- Never commit `.env` files or credentials. Only `infrastructure/.env.example` is tracked.
- CI runs on PRs to `main`/`backend`: `mvn -B clean verify`, a Docker image build, and a compose smoke test against `/actuator/health`.
