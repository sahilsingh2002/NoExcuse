# Database Schema

> All tables, columns, constraints, indexes, enums, and entity relationships.
>
> **Database**: PostgreSQL (local, port 5432, database name: `noexcuse`)
>
> **DDL Strategy**: `hibernate.ddl-auto=update` — Hibernate auto-migrates schema on startup. No manual migration files.

## Entity-Relationship Diagram

```mermaid
erDiagram
    users ||--o{ goals : "has many"
    goals }o--o| goal_templates : "created from"
    goals ||--o| roadmaps : "has one"
    roadmaps ||--o{ learning_units : "contains"

    users {
        bigint id PK
        varchar username UK "NOT NULL, UNIQUE"
        varchar name "NOT NULL"
        varchar email UK "NOT NULL, UNIQUE"
        varchar password_hash "NOT NULL"
        varchar reset_token
        timestamp reset_token_expiry
        varchar role "ENUM: USER, ADMIN"
        timestamp created_at "NOT NULL, immutable"
        timestamp updated_at
    }

    goals {
        bigint id PK
        varchar title "NOT NULL, max 100"
        varchar description "NOT NULL, max 1000"
        varchar custom_description "max 1000"
        date target_date "NOT NULL"
        varchar status "ENUM: ACTIVE, COMPLETED, PAUSED, CANCELLED"
        int hours_per_day "NOT NULL, 1-24"
        varchar difficulty_level "ENUM: EASY, MEDIUM, HARD"
        varchar domain "ENUM: INTERVIEW_PREP, LEARN_TECHNOLOGY, CAREER_SWITCH, CUSTOM"
        bigint user_id FK "NOT NULL → users.id"
        bigint goal_template_id FK "NULLABLE → goal_templates.id"
        timestamp created_at "NOT NULL, immutable"
        timestamp updated_at "NOT NULL"
    }

    goal_templates {
        bigint id PK
        varchar title "NOT NULL, max 100"
        varchar description "NOT NULL, max 1000"
        varchar domain "ENUM: INTERVIEW_PREP, LEARN_TECHNOLOGY, CAREER_SWITCH, CUSTOM"
        varchar color "max 20"
        varchar icon_url "max 255"
        int estimated_duration_days "NOT NULL"
        boolean is_active "NOT NULL"
        varchar difficulty_level "ENUM: EASY, MEDIUM, HARD"
        timestamp created_at "NOT NULL, immutable"
        timestamp updated_at "NOT NULL"
    }

    roadmaps {
        bigint id PK
        bigint goal_id FK "NULLABLE → goals.id"
        timestamp created_at "NOT NULL, immutable"
        timestamp updated_at "NOT NULL"
    }

    learning_units {
        bigint id PK
        varchar title
        varchar description
        int order_index
        boolean is_completed "NOT NULL, default false"
        bigint roadmap_id FK "NULLABLE → roadmaps.id"
        timestamp created_at "NOT NULL, immutable"
        timestamp updated_at "NOT NULL"
    }
```

---

## Table: `users`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `BIGINT` | PK, auto-increment (IDENTITY) | |
| `username` | `VARCHAR` | NOT NULL, UNIQUE | Used for login (alongside email) |
| `name` | `VARCHAR` | NOT NULL | Display name |
| `email` | `VARCHAR` | NOT NULL, UNIQUE | Also used for login and JWT subject |
| `password_hash` | `VARCHAR` | NOT NULL | BCrypt-encoded |
| `reset_token` | `VARCHAR` | NULLABLE | For password reset flow |
| `reset_token_expiry` | `TIMESTAMP` | NULLABLE | Token TTL (5 minutes) |
| `role` | `VARCHAR` | NULLABLE (enum stored as STRING) | `USER` or `ADMIN` |
| `created_at` | `TIMESTAMP` | NOT NULL, immutable | Set via `@PrePersist` |
| `updated_at` | `TIMESTAMP` | NULLABLE | Set via `@PrePersist` / `@PreUpdate` |

**Unique Constraints**: `email` (table-level + column-level), `username` (column-level)

**JPA Entity**: `com.syshtum.noexcuse.model.user.User`

**Implements**: `UserDetails` (Spring Security) — `getUsername()` returns `username`, `getPassword()` returns `passwordHash`.

**Relationships**:
- `OneToMany → Goal` (mapped by `user`, cascade ALL, orphanRemoval=false)

---

## Table: `goals`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `BIGINT` | PK, auto-increment (IDENTITY) | |
| `title` | `VARCHAR(100)` | NOT NULL | From template or custom input |
| `description` | `VARCHAR(1000)` | NOT NULL | From template or custom input |
| `custom_description` | `VARCHAR(1000)` | NULLABLE | User-provided additional context |
| `target_date` | `DATE` | NOT NULL | When the user wants to achieve the goal |
| `status` | `VARCHAR` | Default: `ACTIVE` | Enum: `ACTIVE`, `COMPLETED`, `PAUSED`, `CANCELLED` |
| `hours_per_day` | `INTEGER` | NOT NULL, min=1, max=24 | User-declared daily study hours |
| `difficulty_level` | `VARCHAR` | NOT NULL | Enum: `EASY`, `MEDIUM`, `HARD` |
| `domain` | `VARCHAR` | NOT NULL | Enum: `INTERVIEW_PREP`, `LEARN_TECHNOLOGY`, `CAREER_SWITCH`, `CUSTOM` |
| `user_id` | `BIGINT` | FK → `users.id`, NOT NULL | Owner of the goal (LAZY fetch) |
| `goal_template_id` | `BIGINT` | FK → `goal_templates.id`, NULLABLE | NULL for custom goals |
| `created_at` | `TIMESTAMP` | NOT NULL, immutable | Set via `@PrePersist` |
| `updated_at` | `TIMESTAMP` | NOT NULL | Set via `@PreUpdate` |

**JPA Entity**: `com.syshtum.noexcuse.model.goal.Goal`

**Relationships**:
- `ManyToOne → User` (LAZY, required)
- `ManyToOne → GoalTemplate` (LAZY, optional)
- `OneToOne → Roadmap` (mapped by `goal`, cascade ALL, orphanRemoval=true)

---

## Table: `goal_templates`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `BIGINT` | PK, auto-increment (IDENTITY) | |
| `title` | `VARCHAR(100)` | NOT NULL | Template display title |
| `description` | `VARCHAR(1000)` | NOT NULL | Template description |
| `domain` | `VARCHAR` | NOT NULL (enum as STRING) | Which domain this template belongs to |
| `color` | `VARCHAR(20)` | NULLABLE | Hex color for UI theming |
| `icon_url` | `VARCHAR(255)` | NULLABLE | Path to template icon |
| `estimated_duration_days` | `INTEGER` | NOT NULL | Suggested duration in days |
| `is_active` | `BOOLEAN` | NOT NULL | Whether template is visible to users |
| `difficulty_level` | `VARCHAR` | NULLABLE (enum as STRING) | Suggested difficulty |
| `created_at` | `TIMESTAMP` | NOT NULL, immutable | `@CreationTimestamp` |
| `updated_at` | `TIMESTAMP` | NOT NULL | `@UpdateTimestamp` |

**JPA Entity**: `com.syshtum.noexcuse.model.goal.GoalTemplate`

**Seed Data** (inserted by `DataSeeder` on empty DB):

| Title | Domain | Difficulty | Duration |
|---|---|---|---|
| Crack FAANG Interviews | INTERVIEW_PREP | HARD | 90 days |
| DSA Fundamentals | INTERVIEW_PREP | EASY | 30 days |
| Master Spring Boot | LEARN_TECHNOLOGY | MEDIUM | 60 days |
| React Deep Dive | LEARN_TECHNOLOGY | MEDIUM | 45 days |
| Non-Tech to Developer | CAREER_SWITCH | HARD | 180 days |

---

## Table: `roadmaps`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `BIGINT` | PK, auto-increment (IDENTITY) | |
| `goal_id` | `BIGINT` | FK → `goals.id`, NULLABLE | |
| `created_at` | `TIMESTAMP` | NOT NULL, immutable | Set via `@PrePersist` |
| `updated_at` | `TIMESTAMP` | NOT NULL | Set via `@PrePersist` / `@PreUpdate` |

**JPA Entity**: `com.syshtum.noexcuse.model.roadmap.Roadmap`

**Relationships**:
- `OneToOne → Goal` (LAZY, optional, FK on roadmaps side)
- `OneToMany → LearningUnit` (mapped by `roadmap`, cascade ALL, orphanRemoval=true)

**Helper methods**: `addLearningUnit(unit)`, `removeLearningUnit(unit)` — maintain bidirectional consistency.

---

## Table: `learning_units`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `BIGINT` | PK, auto-increment (IDENTITY) | |
| `title` | `VARCHAR` | NULLABLE | Learning unit name (e.g., "Sliding Window Pattern") |
| `description` | `VARCHAR` | NULLABLE | What this unit covers |
| `order_index` | `INTEGER` | NULLABLE | Position within the roadmap (sorted ascending) |
| `is_completed` | `BOOLEAN` | NOT NULL, default `false` | Completion status |
| `roadmap_id` | `BIGINT` | FK → `roadmaps.id`, NULLABLE | Parent roadmap (LAZY fetch) |
| `created_at` | `TIMESTAMP` | NOT NULL, immutable | Set via `@PrePersist` |
| `updated_at` | `TIMESTAMP` | NOT NULL | Set via `@PrePersist` / `@PreUpdate` |

**JPA Entity**: `com.syshtum.noexcuse.model.roadmap.LearningUnit`

---

## Enums

### `UserRole`
| Value | Display Name |
|---|---|
| `USER` | User |
| `ADMIN` | Admin |

### `GoalStatus`
| Value | Description |
|---|---|
| `ACTIVE` | Goal is currently being pursued |
| `COMPLETED` | Goal has been achieved |
| `PAUSED` | Goal temporarily on hold |
| `CANCELLED` | Goal abandoned |

### `GoalDomain`
| Value | Display Name | Theme Color | Description |
|---|---|---|---|
| `INTERVIEW_PREP` | INTERVIEW PREP | `#3B82F6` | Technical interview preparation |
| `LEARN_TECHNOLOGY` | LEARN TECHNOLOGY | `#10B981` | Master new tools/frameworks |
| `CAREER_SWITCH` | CAREER SWITCH | `#8B5CF6` | Transitioning into tech |
| `CUSTOM` | CUSTOM | `#6B7280` | User-defined goals |

### `GoalDifficulty`
| Value | Display Name |
|---|---|
| `EASY` | Easy |
| `MEDIUM` | Medium |
| `HARD` | Hard |

---

## Notes

- **No explicit migration files** — Schema is managed by Hibernate's `ddl-auto=update`. This is suitable for early development but should be replaced with Flyway/Liquibase before production.
- **Timestamp management** — Most entities use `@PrePersist` / `@PreUpdate` lifecycle callbacks. `GoalTemplate` uses Hibernate's `@CreationTimestamp` / `@UpdateTimestamp` annotations instead.
- **`Goal.updatedAt`** — Set in `@PreUpdate` but NOT in `@PrePersist`, which may cause a NOT NULL violation on initial insert. ⚠️ NEEDS INVESTIGATION.
