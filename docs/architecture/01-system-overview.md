# System Overview

> High-level architecture, technology stack, and project structure for NoExcuse.

## Product Summary

NoExcuse is an **adaptive execution companion** for tech professionals preparing for interviews, learning technologies, or switching careers. It provides structured roadmaps, tracks progress, identifies weaknesses, and adapts plans based on actual user performance.

The core product loop:

```
GOAL → ROADMAP → DAILY ACTIONS → USER EXECUTES → PROGRESS CAPTURED → SYSTEM EVALUATES → PLAN ADAPTS → USER RETURNS
```

## Architecture Style

**Modular Monolith** — a single deployable unit with logically separated modules organized by domain (user, goal, roadmap).

No microservices, message queues, or distributed caching. Infrastructure is intentionally simple per the project's development philosophy of building the smallest correct version first.

## Technology Stack

### Backend

| Technology | Version | Purpose |
|---|---|---|
| Java | 21 | Language |
| Spring Boot | 4.0.6 | Application framework |
| Spring Security | (via Boot) | Authentication & authorization |
| Spring Data JPA / Hibernate | (via Boot) | ORM and data access |
| PostgreSQL | Latest | Relational database |
| JJWT | 0.11.5 | JWT token generation & validation |
| Lombok | Latest | Boilerplate reduction (getters, setters, builders) |
| Jakarta Validation | (via Boot) | Request DTO validation |
| Maven | — | Build tool |

### Frontend

| Technology | Version | Purpose |
|---|---|---|
| React | 18.2 | UI framework |
| TypeScript | 5.4 | Type safety |
| Vite | 5.2 | Build tool & dev server |
| Tailwind CSS | 3.4 | Utility-first CSS |
| shadcn/ui (Radix UI) | Various | UI component library |
| Redux Toolkit | 2.2 | Global state management |
| React Router DOM | 6.22 | Client-side routing |
| Axios | 1.6 | HTTP client |
| React Hook Form | 7.51 | Form handling |
| Lucide React | 0.363 | Icons |
| Sonner | 1.4 | Toast notifications |

### Infrastructure

| Component | Technology |
|---|---|
| Database | PostgreSQL (local, port 5432) |
| ORM DDL strategy | `hibernate.ddl-auto=update` (auto-migrate) |
| Backend server | Embedded Tomcat (Spring Boot) |
| Frontend dev server | Vite |

## Project Structure

```
prodd/
├── Project_Context.md              # Product & engineering context document
├── AGENTS.md                       # AI assistant interaction rules
├── backend/
│   └── noexcuse/
│       ├── pom.xml                 # Maven dependencies
│       └── src/main/java/com/syshtum/noexcuse/
│           ├── NoexcuseApplication.java    # Spring Boot entry point
│           ├── annotation/                 # Custom annotations
│           │   └── PublicEndpoint.java
│           ├── config/                     # Security, JWT filter, seed data
│           │   ├── SecurityConfig.java
│           │   ├── JwtAuthenticationFilter.java
│           │   └── DataSeeder.java
│           ├── controller/                 # REST controllers
│           │   ├── AuthController.java
│           │   └── GoalController.java
│           ├── dto/                        # Data Transfer Objects
│           │   ├── ErrorResponse.java
│           │   ├── auth/                   # Auth request/response DTOs
│           │   ├── goal/                   # Goal request/response DTOs
│           │   └── roadmap/                # Roadmap request/response DTOs
│           ├── exception/                  # Exception handling
│           │   ├── BadRequestException.java
│           │   └── GlobalExceptionHandler.java
│           ├── mapper/                     # Entity ↔ DTO mappers
│           │   └── UserMapper.java
│           ├── model/                      # JPA entities and enums
│           │   ├── user/                   # User, UserRole
│           │   ├── goal/                   # Goal, GoalTemplate, GoalDomain, GoalStatus, GoalDifficulty
│           │   └── roadmap/                # Roadmap, LearningUnit
│           ├── repository/                 # Spring Data JPA repositories
│           │   ├── user/
│           │   ├── goal/
│           │   └── roadmap/
│           └── service/                    # Business logic services
│               ├── UserService.java
│               ├── GoalService.java
│               ├── RoadmapService.java     # ⚠️ INCOMPLETE — methods have empty bodies
│               ├── JwtService.java
│               └── CustomUserDetailService.java
│
└── frontend/
    ├── package.json
    ├── vite.config.ts
    ├── tailwind.config.js
    └── src/
        ├── App.tsx                         # Root component with routing
        ├── main.tsx                        # React entry point
        ├── components/                     # Reusable UI components
        │   ├── ui/                         # shadcn/ui primitives
        │   ├── dashboard/                  # Dashboard widgets
        │   ├── goals/                      # Goal creation flow
        │   ├── login/                      # Login form
        │   ├── signup/                     # Signup form
        │   ├── navbar/                     # Navigation bar
        │   ├── sidebar/                    # Sidebar navigation
        │   └── ...
        ├── pages/                          # Page-level components
        │   ├── Lander.tsx                  # Public landing page
        │   ├── Login_page.tsx
        │   ├── Signup_page.tsx
        │   ├── Home_page.tsx               # Protected dashboard
        │   └── GoalCreation_page.tsx        # Protected goal creation
        ├── redux/                          # State management
        │   ├── store.ts
        │   └── slices/userSlice.tsx
        ├── hooks/                          # Custom React hooks
        │   ├── useAuthInit.ts
        │   └── use-scroll-top.tsx
        └── lib/                            # API client functions
            ├── goals.ts
            └── utils.ts
```

## Domain Modules

The backend is organized into three domain modules:

| Module | Entities | Status |
|---|---|---|
| **User** | `User`, `UserRole` | ✅ Complete |
| **Goal** | `Goal`, `GoalTemplate`, `GoalDomain`, `GoalStatus`, `GoalDifficulty` | ✅ Complete |
| **Roadmap** | `Roadmap`, `LearningUnit` | 🚧 In progress (service layer incomplete) |

## Current Development Stage

The project is in **Loop 1 — Foundation** (Auth + Goal creation + Roadmap model):

- ✅ User registration and login (email/password + JWT)
- ✅ Goal creation (from template and custom)
- ✅ Goal template seeding
- ✅ Goal domain browsing
- 🚧 Roadmap creation for goals (entities and DTOs exist, service logic incomplete)
- ❌ Task system (not yet started)
- ❌ Progress tracking (not yet started)
- ❌ Assessment system (not yet started)
