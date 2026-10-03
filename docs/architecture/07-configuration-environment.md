# Configuration & Environment

> Application properties, environment variables, seed data, and build configuration.

## Backend Configuration

### `application.properties`

**File**: `backend/noexcuse/src/main/resources/application.properties`

| Property | Value | Description |
|---|---|---|
| `spring.application.name` | `noexcuse` | Application name |
| `spring.datasource.url` | `jdbc:postgresql://localhost:5432/noexcuse` | PostgreSQL connection URL |
| `spring.datasource.username` | `postgres` | Database username |
| `spring.datasource.password` | `yourpassword` | Database password |
| `spring.datasource.driver-class-name` | `org.postgresql.Driver` | JDBC driver |
| `spring.jpa.hibernate.ddl-auto` | `update` | Hibernate auto-migrates schema changes |
| `spring.jpa.show-sql` | `true` | Log SQL queries to console |
| `app.jwt.secret` | `DKcVOUYn1mjOG5ckOvPVtawyM0IzkQmG` | HMAC signing key for JWT |
| `app.jwt.expiration-ms` | `86400000` | JWT token lifetime (24 hours) |

> **⚠️ Security Note**: The JWT secret and database password are hardcoded in the properties file. For production, these should be externalized via environment variables or a secrets manager.

### Database Requirements

- PostgreSQL server running on `localhost:5432`
- Database named `noexcuse` must exist before starting the application
- User `postgres` must have full access to the database
- Schema is auto-created/updated by Hibernate on startup

### Hibernate DDL Strategy

`ddl-auto=update` means:
- Hibernate compares the entity model to the existing schema on startup
- Creates new tables/columns as needed
- Does NOT drop columns or tables that are removed from the model
- Suitable for development, NOT recommended for production

**Future consideration**: Migrate to Flyway or Liquibase for versioned, repeatable migrations.

---

## Seed Data (`DataSeeder`)

**File**: `config/DataSeeder.java`

Implements `CommandLineRunner` — runs once on every application startup.

**Behavior**:
1. Checks if `goal_templates` table is empty (`goalTemplateRepository.count() == 0`)
2. If empty, inserts 5 pre-built goal templates:

| # | Title | Domain | Difficulty | Duration | Color |
|---|---|---|---|---|---|
| 1 | Crack FAANG Interviews | INTERVIEW_PREP | HARD | 90 days | `#3B82F6` |
| 2 | DSA Fundamentals | INTERVIEW_PREP | EASY | 30 days | `#60A5FA` |
| 3 | Master Spring Boot | LEARN_TECHNOLOGY | MEDIUM | 60 days | `#10B981` |
| 4 | React Deep Dive | LEARN_TECHNOLOGY | MEDIUM | 45 days | `#34D399` |
| 5 | Non-Tech to Developer | CAREER_SWITCH | HARD | 180 days | `#8B5CF6` |

**Note**: If templates already exist, seeding is skipped entirely. There is no update mechanism for existing seed data.

---

## Frontend Configuration

### Vite Config (`vite.config.ts`)

- React plugin enabled
- Path alias: `@` → `./src`

### Tailwind Config (`tailwind.config.js`)

- Custom theme extensions (colors, fonts, animations)
- Content paths configured for `src/**/*.{ts,tsx}`

### TypeScript Config (`tsconfig.json`)

- Target: ESNext
- Module: ESNext
- JSX: React-JSX
- Strict mode enabled
- Path alias: `@/*` → `src/*`

### Package Scripts

| Script | Command | Description |
|---|---|---|
| `dev` | `vite` | Start dev server |
| `build` | `tsc && vite build` | Type-check + production build |
| `lint` | `eslint . --ext ts,tsx` | Run linting |
| `preview` | `vite preview` | Preview production build |

---

## Backend Dependencies (from `pom.xml`)

### Runtime Dependencies

| Dependency | Purpose |
|---|---|
| `spring-boot-starter-data-jpa` | JPA + Hibernate ORM |
| `spring-boot-starter-webmvc` | REST API framework |
| `spring-boot-starter-security` | Authentication & authorization |
| `spring-boot-starter-validation` | Bean validation (Jakarta) |
| `jjwt-api` (0.11.5) | JWT creation & parsing API |
| `jjwt-impl` (0.11.5) | JWT implementation (runtime) |
| `jjwt-jackson` (0.11.5) | JWT Jackson serialization (runtime) |
| `lombok` | Annotation processor for boilerplate reduction |
| `postgresql` | PostgreSQL JDBC driver (runtime) |

### Test Dependencies

| Dependency | Purpose |
|---|---|
| `spring-boot-starter-data-jpa-test` | JPA testing support |
| `spring-boot-starter-webmvc-test` | Web MVC testing support |
| `spring-boot-starter-security-test` | Security testing support |
| `spring-boot-starter-validation-test` | Validation testing support |

### Build Plugins

| Plugin | Purpose |
|---|---|
| `spring-boot-maven-plugin` | Package as executable JAR (excludes Lombok) |
| `maven-compiler-plugin` | Java 21 compilation with Lombok annotation processing |

---

## Running the Application

### Prerequisites
1. Java 21
2. PostgreSQL running on `localhost:5432`
3. Database `noexcuse` created
4. Node.js (for frontend)

### Backend
```bash
cd backend/noexcuse
./mvnw spring-boot:run
```
Starts on `http://localhost:8080`

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Starts on `http://localhost:5173` (default Vite port)

### Vite Proxy (expected)
The frontend is expected to proxy API requests to the backend. This should be configured in `vite.config.ts` with a proxy rule for `/api/**` → `http://localhost:8080`. ⚠️ **Verify this is configured** — if not, CORS issues will occur.
