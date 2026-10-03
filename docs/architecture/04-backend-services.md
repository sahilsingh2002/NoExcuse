# Backend Services

> Service layer design, responsibilities, dependencies, and business logic flows.

## Service Architecture

The backend follows the standard Spring layered pattern:

```
Controller → Service → Repository → Database
              ↕
           Mapper (Entity ↔ DTO conversion)
```

**Conventions**:
- Services contain business logic and coordinate operations
- Services do NOT return `ResponseEntity` (HTTP-agnostic)
- Constructor injection via `@RequiredArgsConstructor` (Lombok) is preferred
- `RoadmapService` is the exception — it uses `@Autowired` field injection

---

## UserService

**File**: `service/UserService.java`

**Dependencies**:
- `UserRepository`
- `PasswordEncoder` (BCryptPasswordEncoder)

**Methods**:

| Method | Signature | Description |
|---|---|---|
| `registerUser` | `(RegisterRequestDTO) → User` | Validates uniqueness of email and username, hashes password with BCrypt, assigns `USER` role, saves and returns the entity |
| `loginUser` | `(email, password) → User` | Looks up by email, verifies password hash. **Note**: Not used by the controller — auth is handled via Spring Security's `AuthenticationManager` |
| `existsByUsername` | `(username) → boolean` | Check if username is taken |
| `existsByEmail` | `(email) → boolean` | Check if email is taken |
| `findByEmail` | `(email) → Optional<User>` | Lookup by email |
| `findByResetToken` | `(token) → Optional<User>` | Lookup by reset token |
| `createPasswordResetToken` | `(email) → Optional<String>` | Generates UUID token, sets 5-minute expiry, saves to user |
| `resetPassword` | `(token, password) → Optional<User>` | Finds user by reset token, encodes new password, saves |

**Business Rules**:
- Email uniqueness enforced at service level (check before save)
- Username uniqueness enforced at service level
- Password hashing: BCrypt via Spring Security's `PasswordEncoder`
- Reset token TTL: 5 minutes (`LocalDateTime.now().plusSeconds(300)`)

---

## GoalService

**File**: `service/GoalService.java`

**Dependencies**:
- `GoalRepository`
- `GoalTemplateRepository`

**Methods**:

| Method | Signature | Description |
|---|---|---|
| `getGoalDomains` | `() → List<GoalDomainResponseDTO>` | Returns all `GoalDomain` enum values as DTOs (displayName, imageUrl, description, themeColor) |
| `getGoals` | `(domain: String) → List<GoalTemplate>` | Parses domain string, fetches active templates for that domain. **Note**: Returns raw entity, not DTO |
| `createGoalFromTemplate` | `(User, CreateGoalFromTemplateRequestDTO) → GoalResponseDTO` | Creates a goal by copying template fields + user input, saves it |
| `createCustomGoal` | `(User, CreateCustomGoalRequestDTO) → GoalResponseDTO` | Creates a fully custom goal. Difficulty defaults to `MEDIUM`, template is `null` |
| `getUserGoals` | `(User) → List<GoalResponseDTO>` | Fetches all goals for a user by `userId` |

**Business Flows**:

### Create Goal from Template
```
1. Receive request (goalTemplateId, targetDate, hoursPerDay, customDescription)
2. Create new Goal entity
3. Set user from authentication context
4. Set targetDate, hoursPerDay, customDescription from request
5. Look up GoalTemplate by ID (throw BadRequestException if not found)
6. Copy title, description, domain, difficultyLevel from template
7. Set goalTemplate reference
8. Save goal
9. Return GoalResponseDTO
```

### Create Custom Goal
```
1. Receive request (title, description, customDescription, domain, targetDate, hoursPerDay)
2. Create new Goal entity
3. Set all fields from request
4. Hardcode difficultyLevel = MEDIUM
5. Set goalTemplate = null
6. Save goal
7. Return GoalResponseDTO
```

---

## RoadmapService

**File**: `service/RoadmapService.java`

**Status**: 🚧 **INCOMPLETE — Method bodies are empty/unfinished.**

**Dependencies** (via `@Autowired` field injection):
- `RoadmapRepository`
- `LearningUnitRepository`
- `GoalRepository`

**Stub Methods**:

| Method | Signature | Status |
|---|---|---|
| `createRoadmapForGoal` | `(goalId: Long, user: User) → RoadmapResponseDTO` | ⚠️ Empty body — looks up goal but has no return/logic |
| `getRoadmapByGoalId` | `(goalId: Long) → RoadmapResponseDTO` | ⚠️ Incomplete — has dangling `return` statement |

---

## JwtService

**File**: `service/JwtService.java`

**Dependencies**: None (standalone, uses `@Value` injection for config)

**Configuration**:
- `app.jwt.secret` — HMAC signing key (32-char string)
- `app.jwt.expiration-ms` — Token lifetime in milliseconds (86400000 = 24h)

**Methods**:

| Method | Signature | Description |
|---|---|---|
| `generateToken` | `(User) → String` | Creates JWT with subject=`user.email`, issued-at, expiration. Signs with HMAC-SHA key |
| `extractUsername` | `(token: String) → String` | Parses JWT, returns the subject claim (email) |
| `validateToken` | `(token: String) → boolean` | Attempts to parse JWT; returns `true` if valid, `false` on any exception |

**JWT Claims**:
- `sub`: User's email address
- `iat`: Issued-at timestamp
- `exp`: Expiration timestamp

---

## CustomUserDetailService

**File**: `service/CustomUserDetailService.java`

**Dependencies**:
- `UserRepository`

**Implements**: `UserDetailsService` (Spring Security)

**Method**:

| Method | Signature | Description |
|---|---|---|
| `loadUserByUsername` | `(login: String) → UserDetails` | Looks up user by email first, then by username. Throws `UsernameNotFoundException` if neither matches. Returns the `User` entity (which implements `UserDetails`) |

**Used by**: `JwtAuthenticationFilter` (to load user from JWT) and `AuthenticationManager` (for login).

---

## Service Dependency Summary

```mermaid
graph TD
    AuthController --> UserService
    AuthController --> JwtService
    AuthController --> AuthenticationManager
    GoalController --> GoalService

    UserService --> UserRepository
    UserService --> PasswordEncoder

    GoalService --> GoalRepository
    GoalService --> GoalTemplateRepository

    RoadmapService --> RoadmapRepository
    RoadmapService --> LearningUnitRepository
    RoadmapService --> GoalRepository

    JwtAuthenticationFilter --> JwtService
    JwtAuthenticationFilter --> CustomUserDetailService

    CustomUserDetailService --> UserRepository

    AuthenticationManager --> CustomUserDetailService
    AuthenticationManager --> PasswordEncoder
```
