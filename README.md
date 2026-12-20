# NoExcuse - Goal Execution System(Currently in Making)

A closed-loop system that helps users prepare for goals by planning, tracking, measuring, and adapting.

## System Architecture

```
Plan → Track → Measure → Adapt
```

**Tech Stack:**
- Frontend: React
- Backend: Java Spring Boot
- Database: MySQL
- Architecture: Monolithic (no microservices, no message queues)

---

## Project Structure

```
noexcuse/
├── backend/                          # Spring Boot Application
│   ├── src/main/java/com/noexcuse/
│   │   ├── NoExcuseApplication.java
│   │   ├── config/                   # Security, CORS configurations
│   │   ├── controller/               # REST API endpoints
│   │   ├── dto/                     # Request/Response DTOs
│   │   ├── entity/                  # JPA entities
│   │   ├── repository/              # Data access layer
│   │   ├── service/                 # Business logic
│   │   ├── enums/                   # Enumerations
│   │   └── exception/               # Custom exceptions
│   ├── src/main/resources/
│   │   ├── application.yml
│   │   └── db/migration/            # SQL migration files
│   └── pom.xml
├── frontend/                         # React Application
│   ├── src/
│   │   ├── api/                     # API client functions
│   │   ├── components/              # React components
│   │   ├── pages/                   # Page components
│   │   ├── hooks/                   # Custom React hooks
│   │   └── utils/                   # Utility functions
│   ├── public/
│   └── package.json
├── docker-compose.yml               # Docker deployment
└── docs/
    └── IMPLEMENTATION.md            # This file
```

---

## Implementation Phases

### Phase 1: Database Schema

**Status:** Pending

**Objective:** Create MySQL database schema with all required tables.

**Tables to Create:**

| Table | Purpose |
|-------|---------|
| `users` | User accounts and authentication |
| `plans` | Goal plans with timeline |
| `topics` | Subject topics within a plan |
| `tasks` | Daily tasks for each topic |
| `daily_logs` | Daily progress tracking |
| `backlog_snapshots` | Historical backlog metrics |
| `assessments` | Tests and quizzes |
| `questions` | Assessment questions |
| `assessment_attempts` | User test attempts |
| `question_attempts` | Individual answer records |
| `user_weak_topics` | Weak areas tracking |

**Deliverables:**
- [ ] SQL migration files for all tables
- [ ] Indexes for query optimization
- [ ] Foreign key constraints

**Schema Details:**

```sql
-- Users Table
CREATE TABLE users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email)
);

-- Plans Table
CREATE TABLE plans (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    goal VARCHAR(500) NOT NULL,
    timeline_days INT NOT NULL,
    hours_per_day DECIMAL(4,2) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status ENUM('ACTIVE', 'COMPLETED', 'ABANDONED') DEFAULT 'ACTIVE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_user_status (user_id, status),
    INDEX idx_dates (start_date, end_date)
);

-- Topics Table
CREATE TABLE topics (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    plan_id BIGINT NOT NULL,
    name VARCHAR(200) NOT NULL,
    category VARCHAR(100),
    estimated_hours DECIMAL(4,2) NOT NULL,
    difficulty ENUM('BEGINNER', 'INTERMEDIATE', 'ADVANCED') DEFAULT 'INTERMEDIATE',
    priority INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (plan_id) REFERENCES plans(id) ON DELETE CASCADE,
    INDEX idx_plan (plan_id)
);

-- Tasks Table
CREATE TABLE tasks (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    plan_id BIGINT NOT NULL,
    topic_id BIGINT,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    task_type ENUM('LEARNING', 'PRACTICE', 'ASSESSMENT', 'REVIEW') DEFAULT 'LEARNING',
    day_number INT NOT NULL,
    scheduled_date DATE NOT NULL,
    estimated_hours DECIMAL(4,2) NOT NULL,
    actual_hours DECIMAL(4,2) DEFAULT 0,
    status ENUM('PENDING', 'IN_PROGRESS', 'COMPLETED', 'MISSED', 'SKIPPED') DEFAULT 'PENDING',
    order_index INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (plan_id) REFERENCES plans(id) ON DELETE CASCADE,
    FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE SET NULL,
    INDEX idx_plan_day (plan_id, day_number),
    INDEX idx_date (scheduled_date),
    INDEX idx_status (status)
);

-- Daily Logs Table
CREATE TABLE daily_logs (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    plan_id BIGINT NOT NULL,
    log_date DATE NOT NULL,
    planned_hours DECIMAL(4,2) NOT NULL,
    actual_hours DECIMAL(4,2) NOT NULL DEFAULT 0,
    tasks_completed INT DEFAULT 0,
    tasks_missed INT DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (plan_id) REFERENCES plans(id),
    UNIQUE KEY unique_user_plan_date (user_id, plan_id, log_date),
    INDEX idx_date (log_date)
);

-- Backlog Snapshots Table
CREATE TABLE backlog_snapshots (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    plan_id BIGINT NOT NULL,
    snapshot_date DATE NOT NULL,
    backlog_hours DECIMAL(6,2) NOT NULL,
    remaining_capacity_hours DECIMAL(6,2) NOT NULL,
    backlog_percentage DECIMAL(5,2) NOT NULL,
    replan_triggered BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (plan_id) REFERENCES plans(id),
    INDEX idx_plan_date (plan_id, snapshot_date)
);

-- Assessments Table
CREATE TABLE assessments (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    plan_id BIGINT NOT NULL,
    assessment_type ENUM('WEEKLY_TEST', 'RANDOM_QUIZ') NOT NULL,
    title VARCHAR(255) NOT NULL,
    scheduled_date DATE,
    time_limit_minutes INT DEFAULT 60,
    total_questions INT NOT NULL,
    passing_score DECIMAL(5,2) DEFAULT 70.00,
    status ENUM('PENDING', 'IN_PROGRESS', 'COMPLETED') DEFAULT 'PENDING',
    week_number INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (plan_id) REFERENCES plans(id) ON DELETE CASCADE,
    INDEX idx_plan_status (plan_id, status),
    INDEX idx_date (scheduled_date)
);

-- Questions Table
CREATE TABLE questions (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    topic_id BIGINT NOT NULL,
    question_text TEXT NOT NULL,
    option_a TEXT NOT NULL,
    option_b TEXT NOT NULL,
    option_c TEXT NOT NULL,
    option_d TEXT NOT NULL,
    correct_answer ENUM('A', 'B', 'C', 'D') NOT NULL,
    difficulty ENUM('BEGINNER', 'INTERMEDIATE', 'ADVANCED') DEFAULT 'INTERMEDIATE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE CASCADE,
    INDEX idx_topic (topic_id)
);

-- Assessment Attempts Table
CREATE TABLE assessment_attempts (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    assessment_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    score DECIMAL(5,2),
    total_questions INT NOT NULL,
    correct_answers INT DEFAULT 0,
    status ENUM('IN_PROGRESS', 'COMPLETED', 'ABANDONED') DEFAULT 'IN_PROGRESS',
    FOREIGN KEY (assessment_id) REFERENCES assessments(id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_assessment (assessment_id),
    INDEX idx_user (user_id)
);

-- Question Attempts Table
CREATE TABLE question_attempts (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    attempt_id BIGINT NOT NULL,
    question_id BIGINT NOT NULL,
    selected_answer ENUM('A', 'B', 'C', 'D'),
    is_correct BOOLEAN DEFAULT FALSE,
    time_taken_seconds INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (attempt_id) REFERENCES assessment_attempts(id) ON DELETE CASCADE,
    FOREIGN KEY (question_id) REFERENCES questions(id),
    INDEX idx_attempt (attempt_id)
);

-- User Weak Topics Table
CREATE TABLE user_weak_topics (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    topic_id BIGINT NOT NULL,
    accuracy_score DECIMAL(5,2) DEFAULT 0,
    attempts_count INT DEFAULT 0,
    last_attempt_date DATE,
    needs_review BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (topic_id) REFERENCES topics(id),
    UNIQUE KEY unique_user_topic (user_id, topic_id),
    INDEX idx_needs_review (user_id, needs_review)
);
```

---

### Phase 2: Spring Boot Backend Setup

**Status:** Pending

**Objective:** Initialize Spring Boot project with entity classes and repositories.

**Deliverables:**
- [ ] Spring Boot project initialization
- [ ] Entity classes with JPA annotations
- [ ] Repository interfaces (JpaRepository)
- [ ] Application configuration (MySQL, JPA)
- [ ] Enum classes for status types

**Entity Classes:**

```
User.java           - User account entity
Plan.java           - Plan entity with user relationship
Topic.java          - Topic within plan
Task.java           - Daily task entity
DailyLog.java       - Progress tracking
BacklogSnapshot.java - Historical metrics
Assessment.java     - Test/Quiz entity
Question.java       - Assessment question
AssessmentAttempt.java - User test attempt
QuestionAttempt.java - Individual answer
UserWeakTopic.java  - Weak topic tracking
```

**Package Structure:**
```
com.noexcuse
├── config/
│   ├── SecurityConfig.java
│   └── CorsConfig.java
├── entity/
│   ├── User.java
│   ├── Plan.java
│   ├── Topic.java
│   ├── Task.java
│   ├── DailyLog.java
│   ├── BacklogSnapshot.java
│   ├── Assessment.java
│   ├── Question.java
│   ├── AssessmentAttempt.java
│   ├── QuestionAttempt.java
│   └── UserWeakTopic.java
├── repository/
│   ├── UserRepository.java
│   ├── PlanRepository.java
│   ├── TopicRepository.java
│   ├── TaskRepository.java
│   ├── DailyLogRepository.java
│   ├── BacklogSnapshotRepository.java
│   ├── AssessmentRepository.java
│   ├── QuestionRepository.java
│   ├── AssessmentAttemptRepository.java
│   ├── QuestionAttemptRepository.java
│   └── UserWeakTopicRepository.java
└── enums/
    ├── PlanStatus.java
    ├── TaskStatus.java
    ├── TaskType.java
    ├── AssessmentType.java
    └── Difficulty.java
```

---

### Phase 3: Core Services

**Status:** Pending

**Objective:** Implement business logic for plan generation, task management, and backlog calculation.

**Deliverables:**
- [ ] PlanService - Plan creation and topic generation
- [ ] TaskService - Task CRUD operations
- [ ] DailyLogService - Daily progress tracking
- [ ] BacklogService - Backlog calculation logic
- [ ] ReplanService - Plan adjustment logic

**Service Responsibilities:**

#### PlanService
```java
- createPlan(CreatePlanRequest) → Plan
- getPlan(Long planId) → Plan
- generateTopics(Plan, String goal) → List<Topic>
- generateTasks(Plan, List<Topic>) → List<Task>
```

#### TaskService
```java
- getTasksByDay(Long planId, int dayNumber) → List<Task>
- getTasksByDate(Long planId, LocalDate date) → List<Task>
- updateTaskStatus(Long taskId, TaskStatus status, BigDecimal actualHours) → Task
- getMissedTasks(Long planId) → List<Task>
```

#### BacklogService
```java
- calculateBacklog(Long planId) → BacklogResponse
- getBacklogHistory(Long planId, int days) → List<BacklogSnapshot>
- saveBacklogSnapshot(Plan, BigDecimal backlog, BigDecimal capacity) → void
```

#### ReplanService
```java
- triggerReplan(Long planId, ReplanRequest) → ReplanResponse
- redistributeBacklog(Plan, List<Task>, BigDecimal backlog) → List<Task>
- extendTimeline(Plan, BigDecimal backlog) → List<Task>
- addReviewTasks(Plan, List<UserWeakTopic>, BigDecimal backlog) → List<Task>
```

**Core Logic:**

1. **Plan Generation:**
   - Detect goal type from user input
   - Load predefined topic templates
   - Distribute topics across timeline
   - Generate learning + practice tasks per topic
   - Create weekly assessments

2. **Backlog Calculation:**
   - Sum estimated hours for past incomplete tasks
   - Calculate remaining capacity (days remaining × hours/day)
   - Compute backlog percentage
   - Trigger replan if > 30%

3. **Replanning Options:**
   - **Redistribute:** Add backlog hours evenly across remaining tasks
   - **Extend:** Push end date to accommodate backlog
   - **Focus Review:** Add review tasks for weak topics

---

### Phase 4: REST Controllers

**Status:** Pending

**Objective:** Create REST API endpoints for all operations.

**Deliverables:**
- [ ] PlanController - Plan management endpoints
- [ ] TaskController - Task operations endpoints
- [ ] DailyLogController - Daily log endpoints
- [ ] BacklogController - Backlog metrics endpoints
- [ ] AssessmentController - Assessment endpoints

**API Endpoints:**

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/plans` | Create new plan |
| GET | `/api/plans/{id}` | Get plan details |
| GET | `/api/plans/{id}/tasks` | Get tasks (filter by day/date/status) |
| PUT | `/api/tasks/{id}/status` | Update task status |
| GET | `/api/plans/{id}/backlog` | Get backlog metrics |
| POST | `/api/plans/{id}/replan` | Trigger replan |
| GET | `/api/plans/{id}/assessments` | Get assessments |
| POST | `/api/assessments/{id}/start` | Start assessment |
| POST | `/api/attempts/{id}/submit` | Submit answers |
| GET | `/api/plans/{id}/performance` | Get performance summary |

**Request/Response Examples:**

#### Create Plan
```json
// POST /api/plans
// Request:
{
  "goal": "Prepare for coding interview at Google",
  "timelineDays": 30,
  "hoursPerDay": 3.0,
  "startDate": "2026-04-21"
}

// Response:
{
  "id": 1,
  "goal": "Prepare for coding interview at Google",
  "timelineDays": 30,
  "hoursPerDay": 3.0,
  "startDate": "2026-04-21",
  "endDate": "2026-05-21",
  "totalTasks": 60,
  "status": "ACTIVE"
}
```

#### Update Task Status
```json
// PUT /api/tasks/23/status
// Request:
{
  "status": "COMPLETED",
  "actualHours": 2.0
}

// Response:
{
  "id": 23,
  "status": "COMPLETED",
  "actualHours": 2.0,
  "message": "Task updated. Daily log and backlog recalculated."
}
```

#### Get Backlog
```json
// GET /api/plans/1/backlog
// Response:
{
  "planId": 1,
  "backlogHours": 5.0,
  "remainingCapacityHours": 75.0,
  "backlogPercentage": 6.67,
  "replanRecommended": false,
  "missedTasks": [
    {
      "id": 15,
      "title": "Linked Lists - Basics",
      "scheduledDate": "2026-04-22",
      "estimatedHours": 1.5
    }
  ]
}
```

---

### Phase 5: Assessment System

**Status:** Pending

**Objective:** Implement test/quiz generation, scoring, and weak topic identification.

**Deliverables:**
- [ ] AssessmentService - Test generation and management
- [ ] Weekly test generation from covered topics
- [ ] Quiz triggering based on inactivity
- [ ] Scoring logic with per-topic accuracy
- [ ] Weak topic tracking and updates
- [ ] Performance summary endpoints

**Assessment Types:**

1. **Weekly Test:**
   - Generated every 7 days
   - Covers topics from that week
   - 10 questions, 60 minutes
   - Multiple choice (A/B/C/D)

2. **Random Quiz:**
   - Triggered by:
     - 2+ days of inactivity
     - Completion of weak topics
   - 5 questions from weak areas
   - 15 minutes

**Scoring Logic:**
```java
// Per-topic accuracy tracking
for each answer:
    topic = question.topic
    topicCorrectCount[topic]++
    topicTotalCount[topic]++
    
    accuracy = topicCorrectCount[topic] / topicTotalCount[topic]
    
    if accuracy < 70%:
        mark topic as "needs review"
```

**Weak Topic Integration:**
- Replanning considers weak topics
- Adds review tasks for low-accuracy areas
- Prioritizes weak topics in backlog redistribution

---

### Phase 6: React Frontend

**Status:** Pending

**Objective:** Build React UI for plan management and progress tracking.

**Deliverables:**
- [ ] Project setup with Create React App
- [ ] API client functions
- [ ] Plan creation form
- [ ] Task board (Today/Missed/Upcoming/Completed)
- [ ] Backlog dashboard with metrics
- [ ] Assessment view with quiz interface
- [ ] Performance summary page

**Component Structure:**

```
src/
├── api/
│   ├── planApi.js
│   ├── taskApi.js
│   └── assessmentApi.js
├── components/
│   ├── common/
│   │   ├── Header.jsx
│   │   ├── Button.jsx
│   │   ├── Card.jsx
│   │   └── Modal.jsx
│   ├── plan/
│   │   ├── CreatePlanForm.jsx
│   │   ├── PlanOverview.jsx
│   │   └── PlanProgress.jsx
│   ├── tasks/
│   │   ├── TaskBoard.jsx
│   │   ├── TaskColumn.jsx
│   │   ├── TaskCard.jsx
│   │   └── TaskStatusUpdate.jsx
│   ├── backlog/
│   │   ├── BacklogDashboard.jsx
│   │   └── ReplanModal.jsx
│   └── assessment/
│       ├── AssessmentList.jsx
│       ├── AssessmentView.jsx
│       ├── QuizQuestion.jsx
│       └── PerformanceSummary.jsx
├── pages/
│   ├── Dashboard.jsx
│   ├── PlanDetail.jsx
│   └── AssessmentPage.jsx
├── hooks/
│   ├── usePlan.js
│   ├── useTasks.js
│   └── useBacklog.js
└── utils/
    ├── dateUtils.js
    └── formatters.js
```

**Key UI Features:**

1. **Plan Creation:**
   - Goal input (textarea)
   - Timeline slider (7-365 days)
   - Hours per day selector (0.5-12)
   - Start date picker

2. **Task Board:**
   - 4 columns: Today, Missed, Upcoming, Completed
   - Drag-and-drop status update
   - Actual hours input on completion
   - Color-coded priority

3. **Backlog Dashboard:**
   - Visual progress bar (green/yellow/red)
   - Missed tasks list
   - Replan button (when threshold exceeded)
   - Weekly breakdown chart

4. **Assessment View:**
   - Progress indicator
   - Question navigation
   - Timer (optional)
   - Immediate feedback option

---

## Deployment

### Local Development

```bash
# Backend
cd backend
./mvnw spring-boot:run
# Runs on http://localhost:8080

# Frontend
cd frontend
npm install
npm start
# Runs on http://localhost:3000
```

### Docker Compose

```yaml
version: '3.8'
services:
  mysql:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: ${DB_PASSWORD}
      MYSQL_DATABASE: noexcuse
    volumes:
      - mysql_data:/var/lib/mysql
    ports:
      - "3306:3306"

  backend:
    build: ./backend
    environment:
      SPRING_DATASOURCE_URL: jdbc:mysql://mysql:3306/noexcuse
      SPRING_DATASOURCE_USERNAME: root
      SPRING_DATASOURCE_PASSWORD: ${DB_PASSWORD}
    depends_on:
      - mysql
    ports:
      - "8080:8080"

  frontend:
    build: ./frontend
    depends_on:
      - backend
    ports:
      - "80:80"

volumes:
  mysql_data:
```

### Production Checklist

- [ ] MySQL with strong password
- [ ] App-specific database user
- [ ] HTTPS enabled
- [ ] CORS configured for frontend domain
- [ ] Spring Actuator health checks
- [ ] Log rotation configured
- [ ] Regular database backups

---

## Progress Tracking

| Phase | Description | Status | Started | Completed |
|-------|-------------|--------|---------|-----------|
| 1 | Database Schema | Pending | - | - |
| 2 | Spring Boot Setup | Pending | - | - |
| 3 | Core Services | Pending | - | - |
| 4 | REST Controllers | Pending | - | - |
| 5 | Assessment System | Pending | - | - |
| 6 | React Frontend | Pending | - | - |

---

## Commands Reference

```bash
# Start MySQL
mysql -u root -p
CREATE DATABASE noexcuse;

# Run backend tests
./mvnw test

# Build frontend for production
npm run build

# Docker commands
docker-compose up -d --build
docker-compose logs -f
docker-compose down
```
