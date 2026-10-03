# API Reference

> All REST endpoints, request/response contracts, authentication requirements, and error handling.
>
> **Base URL**: `http://localhost:8080` (default Spring Boot)

## Authentication Model

- **Mechanism**: JWT token stored in an HTTP-only cookie named `access_token`
- **Token lifetime**: 24 hours (`86400000` ms)
- **Cookie attributes**: `HttpOnly=true`, `Secure=false`, `SameSite=Lax`, `Path=/`
- **Public endpoints**: Marked with `@PublicEndpoint` annotation — automatically discovered and whitelisted by `SecurityConfig`
- **Protected endpoints**: All routes not marked `@PublicEndpoint` require a valid JWT cookie

---

## Auth Endpoints (`/api/auth`)

### `POST /api/auth/signup` 🔓 Public

Register a new user account.

**Request Body** (`RegisterRequestDTO`):
```json
{
  "name": "string (2-50 chars, required)",
  "email": "string (valid email, required)",
  "password": "string (6-100 chars, required)",
  "username": "string (3-30 chars, required)"
}
```

**Response** (`201 Created`):
```json
{
  "id": 1,
  "name": "John Doe",
  "username": "johndoe",
  "email": "john@example.com"
}
```

**Error Cases**:
- `400 Bad Request` — Email or username already exists (`IllegalArgumentException`)
- `400 Bad Request` — Validation errors (field-level error map)

---

### `POST /api/auth/login` 🔓 Public

Authenticate and receive a JWT cookie.

**Request Body** (`LoginRequestDTO` — record):
```json
{
  "login": "string (email or username, required)",
  "password": "string (6+ chars, required)"
}
```

**Response** (`200 OK`):
```json
{
  "id": 1,
  "name": "John Doe",
  "username": "johndoe",
  "email": "john@example.com"
}
```

**Response Headers**:
```
Set-Cookie: access_token=<jwt>; Path=/; Max-Age=86400; HttpOnly; SameSite=Lax
```

**Auth flow**: Uses Spring Security's `AuthenticationManager` which delegates to `CustomUserDetailService.loadUserByUsername()`. This service looks up the user by email first, then by username.

---

### `POST /api/auth/authenticate` 🔒 Protected

Validate the current session. Used by the frontend on app init to restore user state.

**Request**: No body required. JWT cookie must be present.

**Response** (`200 OK`):
```json
{
  "id": 1,
  "name": "John Doe",
  "username": "johndoe",
  "email": "john@example.com"
}
```

**Error**: `401 Unauthorized` if no valid JWT cookie.

---

### `POST /api/auth/forgot-password` 🔓 Public

Initiate password reset. **⚠️ NOT YET IMPLEMENTED** — currently returns a stub response.

**Request Body**: `string` (raw email)

**Response** (`202 Accepted`):
```
"Password reset instructions sent if email exists"
```

---

### `POST /api/auth/username` 🔓 Public

Check if a username is already taken.

**Request Body**: `string` (raw username)

**Response**:
- `200 OK` — `"User not found"` (username is available)
- `400 Bad Request` — `"User found"` (username is taken)

---

## Goal Endpoints (`/api/goals`)

### `GET /api/goals/domains` 🔒 Protected

Get all available goal domains.

**Response** (`200 OK`):
```json
[
  {
    "displayName": "INTERVIEW PREP",
    "imageUrl": "/images/domains/interview_prep.png",
    "description": "Prepare for technical interviews...",
    "themeColor": "#3B82F6"
  },
  {
    "displayName": "LEARN TECHNOLOGY",
    "imageUrl": "/images/domains/learn_technology.png",
    "description": "Master new tools, frameworks...",
    "themeColor": "#10B981"
  }
]
```

**Source**: Derived from `GoalDomain` enum values (not from database).

---

### `GET /api/goals/{domain}` 🔒 Protected

Get all active goal templates for a specific domain.

**Path Parameter**: `domain` — Domain name string. Automatically uppercased and normalized (spaces/hyphens → underscores). Example: `interview-prep` → `INTERVIEW_PREP`.

**Response** (`200 OK`):
```json
[
  {
    "id": 1,
    "title": "Crack FAANG Interviews",
    "description": "A comprehensive 90-day roadmap...",
    "domain": "INTERVIEW_PREP",
    "color": "#3B82F6",
    "iconUrl": "/images/templates/faang.png",
    "estimatedDurationDays": 90,
    "isActive": true,
    "difficultyLevel": "HARD",
    "createdAt": "2026-10-01T12:00:00",
    "updatedAt": "2026-10-01T12:00:00"
  }
]
```

**Note**: Returns the full `GoalTemplate` entity directly (not a DTO). Only returns templates where `isActive = true`.

**Error Cases**:
- `400 Bad Request` — Invalid domain string
- `400 Bad Request` — No templates found for domain

---

### `POST /api/goals/create` 🔒 Protected

Create a goal from an existing template.

**Request Body** (`CreateGoalFromTemplateRequestDTO` — record):
```json
{
  "goalTemplateId": 1,
  "customDescription": "string (optional)",
  "targetDate": "2026-12-31",
  "hoursPerDay": 3
}
```

**Validation**:
- `targetDate`: Must be present or future (`@FutureOrPresent`)
- `hoursPerDay`: Required, 1–24 (`@NotNull`, `@Min(1)`, `@Max(24)`)

**Response** (`201 Created`):
```json
{
  "id": 1,
  "title": "Crack FAANG Interviews",
  "description": "A comprehensive 90-day roadmap...",
  "customDescription": "Focus on DP and trees",
  "targetDate": "2026-12-31",
  "hoursPerDay": 3,
  "domain": "INTERVIEW_PREP",
  "status": "ACTIVE",
  "createdAt": "2026-10-04T00:00:00",
  "difficultyLevel": "HARD",
  "userId": 1
}
```

**Behavior**: Title, description, domain, and difficulty are copied from the `GoalTemplate`. The authenticated user is automatically set as the owner.

---

### `POST /api/goals/create/custom` 🔒 Protected

Create a fully custom goal (no template).

**Request Body** (`CreateCustomGoalRequestDTO` — record):
```json
{
  "title": "string",
  "description": "string",
  "customDescription": "string",
  "domain": "CUSTOM",
  "targetDate": "2026-12-31",
  "hoursPerDay": 3
}
```

**Response** (`201 Created`): Same shape as `GoalResponseDTO` above.

**Behavior**: Difficulty is hardcoded to `MEDIUM`. `goalTemplate` is set to `null`.

---

### `GET /api/goals/` 🔒 Protected

Get all goals for the authenticated user.

**Response** (`200 OK`):
```json
[
  {
    "id": 1,
    "title": "Crack FAANG Interviews",
    "description": "...",
    "customDescription": "...",
    "targetDate": "2026-12-31",
    "hoursPerDay": 3,
    "domain": "INTERVIEW_PREP",
    "status": "ACTIVE",
    "createdAt": "2026-10-04T00:00:00",
    "difficultyLevel": "HARD",
    "userId": 1
  }
]
```

---

## Roadmap Endpoints

> **⚠️ NO CONTROLLER EXISTS YET** — `RoadmapService` has incomplete method bodies. No `RoadmapController` has been created.

**Planned** (based on existing DTOs and service stubs):

| Method | Path | Description | Status |
|---|---|---|---|
| POST | `/api/roadmaps/create` | Create roadmap for a goal | 🚧 Service stub exists |
| GET | `/api/roadmaps/{goalId}` | Get roadmap by goal ID | 🚧 Service stub exists |

**DTOs ready**:
- `CreateRoadmapRequestDTO` — fields: `goalId` (Long)
- `RoadmapResponseDTO` — fields: `id`, `goalId`, `units` (List of `LearningUnitResponseDTO`)
- `LearningUnitResponseDTO` — fields: `id`, `title`, `description`, `orderIndex`, `isCompleted`

---

## Error Handling

All errors are handled centrally by `GlobalExceptionHandler` (`@ControllerAdvice`).

| Exception | HTTP Status | Response Format |
|---|---|---|
| `MethodArgumentNotValidException` | 400 Bad Request | `{ "fieldName": "error message" }` (map) |
| `BadRequestException` | 400 Bad Request | `{ "message": "error message" }` (ErrorResponse) |
| `DataIntegrityViolationException` | 409 Conflict | `"Data integrity violation: ..."` (string) |
| `IllegalArgumentException` | 400 Bad Request | `"error message"` (string) |
| `Exception` (catch-all) | 500 Internal Server Error | `"An unexpected error occurred: ..."` (string) |

**Note**: Error response formats are inconsistent — some return JSON objects, some return plain strings. This could be standardized in the future.
