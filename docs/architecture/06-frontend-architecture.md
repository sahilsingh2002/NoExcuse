# Frontend Architecture

> React application structure, state management, routing, API integration, and component organization.

## Technology Stack

| Technology | Purpose |
|---|---|
| React 18.2 | UI framework |
| TypeScript 5.4 | Type safety |
| Vite 5.2 | Build tool & dev server |
| Tailwind CSS 3.4 | Styling |
| shadcn/ui (Radix UI) | UI component library |
| Redux Toolkit 2.2 | Global state management |
| React Router DOM 6.22 | Client-side routing |
| Axios 1.6 | HTTP client |
| React Hook Form 7.51 | Form handling |
| Lucide React | Icons |
| Sonner | Toast notifications |

## Application Entry Point

```
index.html → main.tsx → App.tsx
```

**`main.tsx`**: Wraps the app with `BrowserRouter`, Redux `Provider`, and `Toaster` (Sonner).

**`App.tsx`**: Root component that:
1. Initializes auth state via `useAuthInit()` hook
2. Shows a loading spinner during auth check
3. Renders route definitions

## Routing

| Route | Component | Auth Required | Behavior |
|---|---|---|---|
| `/` | `Lander` | No | Public landing page |
| `/login` | `Login_page` | No | Redirects to `/home` if already logged in |
| `/signup` | `Signup_page` | No | Redirects to `/home` if already logged in |
| `/home` | `Home_page` | Yes | Redirects to `/login` if not authenticated |
| `/goals/create` | `GoalCreation_page` | Yes | Redirects to `/login` if not authenticated |

**Auth check**: `isLoggedIn = userdetails.username.length > 0` (from Redux store).

## State Management (Redux)

### Store Configuration

**File**: `redux/store.ts`

Single store with one slice:

```typescript
{
  user: UserState
}
```

**Types exported**: `RootState`, `AppDispatch`

### User Slice

**File**: `redux/slices/userSlice.tsx`

```typescript
interface UserState {
  username: string;
  email: string;
  name: string;
}
```

**Initial state**: All empty strings.

**Actions**:
- `changeUser(payload: UserState)` — Sets username, email, and name from payload.

**Used by**:
- `useAuthInit` hook (set user on auth check)
- Login component (set user after successful login)
- Navbar/Sidebar (display user info)

## Custom Hooks

### `useAuthInit()`

**File**: `hooks/useAuthInit.ts`

**Purpose**: Bootstrap authentication state on app load.

**Behavior**:
1. Sets up a global Axios response interceptor:
   - On 401/403 from any API call → clear Redux user state + redirect to `/login`
2. Calls `POST /api/auth/authenticate` with credentials
3. If valid session: dispatches `changeUser()` with user data
4. If invalid: dispatches empty user state
5. Sets `isLoading = false` when complete

**Returns**: `{ isLoading: boolean }`

### `useScrollTop()`

**File**: `hooks/use-scroll-top.tsx`

Scroll-position tracking hook (likely for navbar effects).

## API Client Layer

### Goals API

**File**: `lib/goals.ts`

| Function | HTTP Method | Endpoint | Returns |
|---|---|---|---|
| `fetchGoalDomains()` | GET | `/api/goals/domains` | `GoalDomainOption[]` |
| `fetchGoalTemplatesByDomain(domain)` | GET | `/api/goals/{domain}` | `GoalTemplate[]` |
| `createGoalFromTemplate(...)` | POST | `/api/goals/create` | `GoalResponseDTO` |
| `createCustomGoal(payload)` | POST | `/api/goals/create/custom` | `GoalResponseDTO` |
| `fetchUserGoals()` | GET | `/api/goals/` | `GoalResponseDTO[]` |

All functions use `withCredentials: true` to send the JWT cookie.

### TypeScript Types (Frontend)

```typescript
type GoalDomainOption = {
  displayName: string;
  description: string;
  imageUrl: string;
  themeColor: string;
};

type GoalTemplate = {
  id: number;
  title: string;
  description: string;
  domain: string;
  difficultyLevel?: string;
  estimatedDurationDays?: number;
  color?: string;
  iconUrl?: string;
};

type GoalResponseDTO = {
  id: number;
  title: string;
  description: string;
  customDescription?: string;
  targetDate: string;
  hoursPerDay: number;
  domain: string;
  status: string;
  createdAt: string;
  difficultyLevel: string;
  userId: number;
};
```

## Component Structure

```
src/components/
├── ui/                     # shadcn/ui primitives (auto-generated)
│   ├── button.tsx
│   ├── card.tsx
│   ├── input.tsx
│   ├── label.tsx
│   ├── select.tsx
│   ├── sheet.tsx
│   ├── avatar.tsx
│   ├── aspect-ratio.tsx
│   ├── dropdown-menu.tsx
│   ├── navigation-menu.tsx
│   ├── popover.tsx
│   └── sonner.tsx
│
├── dashboard/              # Dashboard feature components
│   ├── ProgressRing.tsx    # Circular progress indicator
│   ├── RecommendationCard.tsx
│   ├── StreakCard.tsx       # Streak display
│   └── TaskCard.tsx         # Task display card
│
├── goals/                  # Goal creation flow
│   └── GoalCreationPage.tsx
│
├── login/                  # Auth forms
│   └── Login.tsx
├── signup/
│   └── Signup.tsx
│
├── navbar/
│   └── Navbar.tsx
├── sidebar/
│   └── Sidebar.tsx
├── footer/
│   └── Footer.tsx
│
├── heroes/
│   └── Heroes.tsx          # Landing page hero sections
├── heading/
│   └── Heads.tsx
├── home/
│   └── Home.tsx            # Main dashboard component
├── logo/
│   └── Logo.tsx
├── useritem/
│   └── UserItem.tsx
│
├── LoadingSpinner.tsx      # Full-page loading state
├── mode-toggle.tsx         # Dark/light theme toggle
└── theme-provider.tsx      # Theme context provider (next-themes)
```

## Pages

Pages are thin wrappers that compose layout and feature components:

| Page | File | Description |
|---|---|---|
| `Lander` | `pages/Lander.tsx` | Public landing page |
| `Login_page` | `pages/Login_page.tsx` | Login form page |
| `Signup_page` | `pages/Signup_page.tsx` | Registration form page |
| `Home_page` | `pages/Home_page.tsx` | Protected dashboard |
| `GoalCreation_page` | `pages/GoalCreation_page.tsx` | Protected goal creation wizard |

## Theming

- **Provider**: `next-themes` via custom `ThemeProvider` wrapper
- **Default theme**: `dark`
- **Storage key**: `vite-ui-theme` (localStorage)
- **Design direction**: Dark + black + blue/violet + premium + energetic (from Project Context)

## Build Configuration

- **Vite config**: `vite.config.ts`
- **TypeScript config**: `tsconfig.json`
- **Tailwind config**: `tailwind.config.js` (customized)
- **PostCSS**: `postcss.config.js` (Tailwind + Autoprefixer)
- **Path aliases**: `@/` maps to `src/` directory
