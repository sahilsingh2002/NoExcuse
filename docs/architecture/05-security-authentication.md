# Security & Authentication

> JWT authentication flow, filter chain configuration, and security design.

## Overview

NoExcuse uses **stateless JWT authentication** with tokens stored in HTTP-only cookies. There is no session management — each request is independently authenticated via the JWT cookie.

## Authentication Flow

```mermaid
sequenceDiagram
    participant Browser
    participant Frontend
    participant AuthController
    participant AuthManager
    participant CustomUserDetailService
    participant JwtService
    participant DB

    Note over Browser,DB: Registration Flow
    Browser->>Frontend: Fill signup form
    Frontend->>AuthController: POST /api/auth/signup
    AuthController->>DB: Save new user (BCrypt hash)
    AuthController-->>Frontend: 201 Created (UserResponseDTO)

    Note over Browser,DB: Login Flow
    Browser->>Frontend: Fill login form
    Frontend->>AuthController: POST /api/auth/login
    AuthController->>AuthManager: authenticate(login, password)
    AuthManager->>CustomUserDetailService: loadUserByUsername(login)
    CustomUserDetailService->>DB: findByEmail(login) OR findByUsername(login)
    CustomUserDetailService-->>AuthManager: UserDetails
    AuthManager-->>AuthController: Authentication (verified)
    AuthController->>JwtService: generateToken(user)
    JwtService-->>AuthController: JWT string
    AuthController-->>Frontend: 200 OK + Set-Cookie: access_token=JWT

    Note over Browser,DB: Subsequent Authenticated Requests
    Browser->>Frontend: Navigate to protected page
    Frontend->>AuthController: GET /api/goals/ (Cookie: access_token=JWT)
    Note over AuthController: JwtAuthenticationFilter intercepts
    AuthController->>JwtService: validateToken(token)
    AuthController->>JwtService: extractUsername(token)
    AuthController->>CustomUserDetailService: loadUserByUsername(email)
    CustomUserDetailService->>DB: findByEmail(email)
    Note over AuthController: SecurityContext populated
    AuthController-->>Frontend: 200 OK (data)
```

## Security Components

### `@PublicEndpoint` Annotation

**File**: `annotation/PublicEndpoint.java`

A custom marker annotation that can be applied to methods or classes. The `SecurityConfig` scans all handler methods at startup and collects paths annotated with `@PublicEndpoint` into a whitelist.

**Currently applied to**:
- `POST /api/auth/login`
- `POST /api/auth/signup`
- `POST /api/auth/forgot-password`
- `POST /api/auth/username`

### `JwtAuthenticationFilter`

**File**: `config/JwtAuthenticationFilter.java`

Extends `OncePerRequestFilter`. Runs before `UsernamePasswordAuthenticationFilter` in the filter chain.

**Logic**:
1. Extract `access_token` cookie from the request
2. If cookie exists and token is valid:
   - Extract email from JWT subject claim
   - Load `UserDetails` via `CustomUserDetailService`
   - Create `UsernamePasswordAuthenticationToken` with user details and authorities
   - Set it in `SecurityContextHolder`
3. Continue filter chain (whether authenticated or not)

**Token source**: HTTP-only cookie only. Does NOT read `Authorization` header.

### `SecurityConfig`

**File**: `config/SecurityConfig.java`

**Configuration**:
- CSRF: **Disabled** (stateless JWT auth, no sessions)
- Method security: **Enabled** (`@EnableMethodSecurity`)
- Password encoder: **BCryptPasswordEncoder**

**Filter chain construction**:
1. At startup, iterates all `RequestMappingHandlerMapping` entries
2. Collects paths from handlers annotated with `@PublicEndpoint`
3. Configures Spring Security:
   - Public paths → `permitAll()`
   - All other paths → `authenticated()`
4. Adds `JwtAuthenticationFilter` before `UsernamePasswordAuthenticationFilter`

**Beans provided**:
- `PasswordEncoder` (BCryptPasswordEncoder)
- `SecurityFilterChain`
- `AuthenticationManager`

## JWT Token Details

| Property | Value |
|---|---|
| **Algorithm** | HMAC-SHA (via `Keys.hmacShaKeyFor()`) |
| **Secret key** | 32-character string from `app.jwt.secret` |
| **Lifetime** | 24 hours (86,400,000 ms) |
| **Subject claim** | User's email address |
| **Storage** | HTTP-only cookie (`access_token`) |
| **Cookie attributes** | `HttpOnly=true`, `Secure=false`, `SameSite=Lax`, `Path=/`, `MaxAge=86400` |

## Frontend Auth Integration

**File**: `hooks/useAuthInit.ts`

On app initialization:
1. Calls `POST /api/auth/authenticate` with `withCredentials: true`
2. If successful, dispatches `changeUser()` to Redux store
3. If failed, clears user state

**Global Axios interceptor**:
- On 401 or 403 response from any API call:
  - Clears Redux user state
  - Redirects to `/login`

**Route protection** (in `App.tsx`):
- Public routes (`/login`, `/signup`, `/`): Redirect to `/home` if already logged in
- Protected routes (`/home`, `/goals/create`): Redirect to `/login` if not logged in
- Login state is determined by checking `userdetails.username.length > 0` from Redux

## Security Notes

- **No refresh tokens** — When the JWT expires after 24 hours, the user must re-login
- **No logout endpoint** — Client-side only (clearing the cookie from the browser)
- **`Secure=false`** — Cookies are not restricted to HTTPS. Must be changed for production
- **CORS** — No explicit CORS configuration. Frontend and backend are expected to run on the same origin (Vite proxy)
- **Password reset** — Token generation exists in `UserService` but the controller endpoint is a stub
- **JWT secret in properties file** — Should be externalized to environment variables for production
