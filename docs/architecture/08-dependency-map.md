# Dependency Map

> Inter-component dependencies, data flow diagrams, and request lifecycle.

## Full System Data Flow

```mermaid
graph TB
    subgraph Frontend["Frontend (React + Vite)"]
        Browser["Browser"]
        Router["React Router"]
        Redux["Redux Store"]
        AuthHook["useAuthInit Hook"]
        GoalsAPI["goals.ts API Client"]
        Pages["Pages"]
        Components["Components"]
    end

    subgraph Backend["Backend (Spring Boot)"]
        subgraph Filters["Filter Chain"]
            JwtFilter["JwtAuthenticationFilter"]
        end

        subgraph Controllers
            AuthCtrl["AuthController"]
            GoalCtrl["GoalController"]
        end

        subgraph Services
            UserSvc["UserService"]
            GoalSvc["GoalService"]
            RoadmapSvc["RoadmapService 🚧"]
            JwtSvc["JwtService"]
            UserDetailSvc["CustomUserDetailService"]
        end

        subgraph Repositories
            UserRepo["UserRepository"]
            GoalRepo["GoalRepository"]
            GoalTemplateRepo["GoalTemplateRepository"]
            RoadmapRepo["RoadmapRepository"]
            LearningUnitRepo["LearningUnitRepository"]
        end

        ExHandler["GlobalExceptionHandler"]
        SecConfig["SecurityConfig"]
        Seeder["DataSeeder"]
    end

    subgraph Database["PostgreSQL"]
        UsersTable["users"]
        GoalsTable["goals"]
        TemplatesTable["goal_templates"]
        RoadmapsTable["roadmaps"]
        UnitsTable["learning_units"]
    end

    Browser --> Router
    Router --> Pages
    Pages --> Components
    Pages --> GoalsAPI
    AuthHook --> Redux
    GoalsAPI -->|"HTTP + Cookie"| JwtFilter

    JwtFilter -->|"public"| AuthCtrl
    JwtFilter -->|"authenticated"| GoalCtrl
    JwtFilter --> JwtSvc
    JwtFilter --> UserDetailSvc

    AuthCtrl --> UserSvc
    AuthCtrl --> JwtSvc
    GoalCtrl --> GoalSvc

    UserSvc --> UserRepo
    GoalSvc --> GoalRepo
    GoalSvc --> GoalTemplateRepo
    RoadmapSvc --> RoadmapRepo
    RoadmapSvc --> LearningUnitRepo
    RoadmapSvc --> GoalRepo
    UserDetailSvc --> UserRepo

    UserRepo --> UsersTable
    GoalRepo --> GoalsTable
    GoalTemplateRepo --> TemplatesTable
    RoadmapRepo --> RoadmapsTable
    LearningUnitRepo --> UnitsTable

    Seeder -->|"on startup"| GoalTemplateRepo
    ExHandler -.->|"intercepts"| Controllers
```

## Request Lifecycle

### Authenticated API Request

```mermaid
sequenceDiagram
    participant Browser
    participant JwtFilter as JwtAuthenticationFilter
    participant JwtSvc as JwtService
    participant UserDetailSvc as CustomUserDetailService
    participant SecurityCtx as SecurityContextHolder
    participant Controller
    participant Service
    participant Repository
    participant DB as PostgreSQL

    Browser->>JwtFilter: HTTP Request + Cookie (access_token=JWT)
    JwtFilter->>JwtFilter: Extract cookie value
    JwtFilter->>JwtSvc: validateToken(jwt)
    JwtSvc-->>JwtFilter: true
    JwtFilter->>JwtSvc: extractUsername(jwt)
    JwtSvc-->>JwtFilter: "user@email.com"
    JwtFilter->>UserDetailSvc: loadUserByUsername("user@email.com")
    UserDetailSvc->>DB: SELECT * FROM users WHERE email = ?
    DB-->>UserDetailSvc: User entity
    UserDetailSvc-->>JwtFilter: UserDetails
    JwtFilter->>SecurityCtx: Set Authentication
    JwtFilter->>Controller: Forward request
    Controller->>Controller: @AuthenticationPrincipal User user
    Controller->>Service: business method(user, dto)
    Service->>Repository: JPA query
    Repository->>DB: SQL
    DB-->>Repository: Results
    Repository-->>Service: Entity/List
    Service-->>Controller: ResponseDTO
    Controller-->>Browser: HTTP Response (JSON)
```

## Component Dependency Matrix

### Backend — Who depends on whom

| Component | Depends On |
|---|---|
| `NoexcuseApplication` | Spring Boot autoconfiguration |
| **Controllers** | |
| `AuthController` | `UserService`, `JwtService`, `AuthenticationManager`, `UserMapper` |
| `GoalController` | `GoalService` |
| **Services** | |
| `UserService` | `UserRepository`, `PasswordEncoder` |
| `GoalService` | `GoalRepository`, `GoalTemplateRepository` |
| `RoadmapService` | `RoadmapRepository`, `LearningUnitRepository`, `GoalRepository` |
| `JwtService` | Config properties (`app.jwt.secret`, `app.jwt.expiration-ms`) |
| `CustomUserDetailService` | `UserRepository` |
| **Config** | |
| `SecurityConfig` | `JwtAuthenticationFilter`, `ApplicationContext`, `AuthenticationConfiguration` |
| `JwtAuthenticationFilter` | `JwtService`, `CustomUserDetailService` |
| `DataSeeder` | `GoalTemplateRepository` |
| **Repositories** | |
| `UserRepository` | `User` entity |
| `GoalRepository` | `Goal` entity |
| `GoalTemplateRepository` | `GoalTemplate` entity |
| `RoadmapRepository` | `Roadmap` entity |
| `LearningUnitRepository` | `LearningUnit` entity |

### Frontend — Who depends on whom

| Component | Depends On |
|---|---|
| `App.tsx` | `useAuthInit`, Redux (`useSelector`), Router, `ThemeProvider`, All pages |
| `main.tsx` | Redux `store`, `BrowserRouter`, `Toaster` |
| Pages | Components, API client (`lib/goals.ts`), Redux |
| `useAuthInit` | `axios`, Redux (`useDispatch`), Router (`useNavigate`) |
| `lib/goals.ts` | `axios` |
| `redux/store.ts` | `userSlice` |
| `userSlice.tsx` | Redux Toolkit |

## Entity Relationship Summary

```mermaid
graph LR
    User["User"]
    Goal["Goal"]
    GoalTemplate["GoalTemplate"]
    Roadmap["Roadmap"]
    LearningUnit["LearningUnit"]

    User -->|"1:N"| Goal
    GoalTemplate -->|"1:N (optional)"| Goal
    Goal -->|"1:1"| Roadmap
    Roadmap -->|"1:N"| LearningUnit
```

### Cascade Rules

| Parent | Child | Cascade | Orphan Removal |
|---|---|---|---|
| `User` → `Goal` | ALL | No |
| `Goal` → `Roadmap` | ALL | Yes |
| `Roadmap` → `LearningUnit` | ALL | Yes |

**Implication**: Deleting a `Goal` will cascade-delete its `Roadmap` and all `LearningUnits`. Deleting a `User` will cascade-delete all their `Goals` (and transitively, roadmaps and learning units).

## Repository Query Methods

| Repository | Method | Query |
|---|---|---|
| `UserRepository` | `findByEmail(email)` | `SELECT * FROM users WHERE email = ?` |
| `UserRepository` | `findByUsername(username)` | `SELECT * FROM users WHERE username = ?` |
| `UserRepository` | `findByResetToken(token)` | `SELECT * FROM users WHERE reset_token = ?` |
| `UserRepository` | `existsByEmail(email)` | `SELECT COUNT(*) > 0 FROM users WHERE email = ?` |
| `UserRepository` | `existsByUsername(username)` | `SELECT COUNT(*) > 0 FROM users WHERE username = ?` |
| `GoalRepository` | `findByUserId(userId)` | `SELECT * FROM goals WHERE user_id = ?` |
| `GoalTemplateRepository` | `findByDomain(domain)` | `SELECT * FROM goal_templates WHERE domain = ?` |
| `GoalTemplateRepository` | `findByDomainAndDifficultyLevel(d, l)` | `SELECT * FROM goal_templates WHERE domain = ? AND difficulty_level = ?` |
| `GoalTemplateRepository` | `findByDomainAndIsActiveTrue(domain)` | `SELECT * FROM goal_templates WHERE domain = ? AND is_active = true` |
| `RoadmapRepository` | `findByGoalId(goalId)` | `SELECT * FROM roadmaps WHERE goal_id = ?` |
| `LearningUnitRepository` | `findByRoadmapIdOrderByOrderIndexAsc(id)` | `SELECT * FROM learning_units WHERE roadmap_id = ? ORDER BY order_index ASC` |
