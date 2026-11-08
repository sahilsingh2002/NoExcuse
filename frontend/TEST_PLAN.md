# Test Plan for Goal Management Feature

## 1. Introduction
This test plan outlines the testing approach for the goal management feature in the frontend application, focusing on the recent changes in:
- frontend/src/App.tsx
- frontend/src/components/goals/GoalCreationPage.tsx
- frontend/src/components/home/Home.tsx
- frontend/src/lib/goals.ts

The feature allows users to create goals either from predefined templates or as custom goals.

## 2. Features to be Tested
- Authentication flow and redirection (App.tsx)
- Theme provider setup (App.tsx)
- Routing for login, signup, home, goal creation, and lander pages (App.tsx)
- Goal domain fetching and selection (GoalCreationPage.tsx)
- Goal template fetching by domain (GoalCreationPage.tsx)
- Custom goal creation mode (GoalCreationPage.tsx)
- Template-based goal creation mode (GoalCreationPage.tsx)
- Form validation for custom and template modes (GoalCreationPage.tsx)
- Goal submission handling (GoalCreationPage.tsx)
- Loading and error states (GoalCreationPage.tsx, Home.tsx)
- Successful goal creation and navigation to home (GoalCreationPage.tsx)
- User goals fetching and display (Home.tsx)
- Empty state handling when no goals exist (Home.tsx)
- API service functions in goals.ts (fetchGoalDomains, fetchGoalTemplatesByDomain, createGoalFromTemplate, createCustomGoal, fetchUserGoals)

## 3. Testing Types
- Functional Testing
- UI Testing
- API Testing (via mocking or integration)
- Edge Case Testing
- Security Testing
- Performance Testing
- Regression Testing
- Accessibility Testing (basic)

## 4. Test Environment
- Frontend: React with Vite, TypeScript
- Backend: Spring Boot Java API
- Testing Tools: Vitest + React Testing Library (recommended) or Jest
- Browsers: Chrome, Firefox, Safari (latest versions)
- Mobile: Responsive design testing

## 5. Test Data
- Valid goal domains: Study, Career, Fitness, Language, Business, Custom
- Valid goal templates (various per domain)
- Valid user credentials (for authenticated testing)
- Invalid/malformed test data for negative testing
- Empty and large dataset scenarios
- Date boundary values (past, present, future dates)
- Hours per day: 1 (min), 24 (max), and invalid values

## 6. Test Cases

### 6.1 App.tsx
| Test Case | Description | Expected Result |
|-----------|-------------|-----------------|
| AUTH-001 | Authenticated user visits root path | Redirected to /home |
| AUTH-002 | Unauthenticated user visits /home | Redirected to /login |
| AUTH-003 | Authenticated user visits /login or /signup | Redirected to /home |
| AUTH-004 | Unauthenticated user visits /goals/create | Redirected to /login |
| ROUT-001 | Navigate to /login renders Login page | Login page visible |
| ROUT-002 | Navigate to /signup renders Signup page | Signup page visible |
| ROUT-003 | Navigate to /home renders Home page | Home page visible |
| ROUT-004 | Navigate to /goals/create renders GoalCreationPage | Goal creation form visible |
| ROUT-005 | Navigate to / renders Lander page | Lander page visible |
| THEM-001 | Theme provider wraps application | Theme context available |

### 6.2 GoalCreationPage.tsx
| Test Case | Description | Expected Result |
|-----------|-------------|-----------------|
| GCP-001 | On mount, fetch goal domains | Domains list populated, first domain selected |
| GCP-002 | Domain change triggers template fetch | Templates for selected domain loaded |
| GCP-003 | Selecting a template sets selectedTemplateId | Selected template ID updates |
| GCP-004 | Toggle to custom mode hides template selection | Custom mode form visible |
| GCP-005 | Toggle to template mode hides custom form | Template selection visible |
| GCP-006 | Submit custom goal with valid data | Calls createGoalFromTemplate with payload |
| GCP-007 | Submit template goal with valid data | Calls createCustomGoal with payload |
| GCP-008 | Submit without title/description in custom mode | Error: "Please fill in all fields" |
| GCP-009 | Submit without template selection | Error: "Please choose a goal template." |
| GCP-010 | Submit with hoursPerDay < 1 or > 24 | Input validation prevents invalid values |
| GCP-011 | Submit with past targetDate | Input validation prevents past dates (min=today) |
| GCP-012 | Loading state during domain/template fetch | Loading spinner visible |
| GCP-013 | Error state on API failure | Error message displayed |
| GCP-014 | Success state on goal creation | Success message displayed, redirects to home after 900ms |
| GCP-015 | Form fields reset after successful submission | Form cleared (if applicable) |
| GCP-016 | Accessibility: form labels associated with inputs | Screen readers can navigate form |
| GCP-017 | Keyboard navigation: tab order logical | Tab moves through fields in expected order |

### 6.3 Home.tsx
| Test Case | Description | Expected Result |
|-----------|-------------|-----------------|
| HOME-001 | On mount, fetch user goals | Goals list populated or empty state shown |
| HOME-002 | Empty goals state shows message and CTA | "You haven't created any goals yet." + Create button |
| HOME-003 | Create button navigates to goal creation | URL changes to /goals/create |
| HOME-004 | Goals list renders each goal with correct data | Title, description, domain, status, hours/day, target date |
| HOME-005 | Error state on API failure | Error message displayed |
| HOME-006 | Loading state during fetch | Loading spinner visible |
| HOME-007 | Goals grid responsive layout | 1 column (mobile), 2 columns (tablet), 3 columns (desktop) |
| HOME-008 | Dark mode images toggle correctly | empty.png in light, empty_dark.png in dark |
| HOME-009 | Goal card hover effect | Shadow elevation on hover |
| HOME-010 | Line clamp for description | Text truncated after 2 lines |

### 6.4 goals.ts (API Services)
| Test Case | Description | Expected Result |
|-----------|-------------|-----------------|
| API-001 | fetchGoalDomains calls correct endpoint | GET /api/goals/domains with withCredentials |
| API-002 | fetchGoalTemplatesByDomain calls correct endpoint | GET /api/goals/{domain} with withCredentials and domain param |
| API-003 | createGoalFromTemplate calls correct endpoint | POST /api/goals/create with payload and withCredentials |
| API-004 | createCustomGoal calls correct endpoint | POST /api/goals/create/custom with payload and withCredentials |
| API-005 | fetchUserGoals calls correct endpoint | GET /api/goals/ with withCredentials |
| API-006 | Services handle HTTP errors | Throw error with message from response or default |
| API-007 | Services return typed data | Response data matches TypeScript interfaces |
| API-008 | Timeout handling (if implemented) | Fail gracefully on network timeout |
| API-009 | Invalid JSON response handling | Throw parsing error |
| API-010 | withCredentials always set | All requests include credentials for auth |

## 7. Edge Cases
- **Null/Empty Responses**: 
  - Empty domains array -> show error, disable domain selection
  - Empty templates array -> show "No templates available"
  - Null user data in App -> redirect to login
  - Empty goals array in Home -> show empty state
- **Invalid Inputs**:
  - Special characters in goal title/description (XSS attempts)
  - Extremely long strings (over 1000 chars)
  - SQL injection attempts in input fields
  - Malformed date strings (invalid ISO format)
  - Non-numeric hoursPerDay (strings, negative, decimals)
  - Future dates beyond reasonable range (e.g., year 3000)
- **Race Conditions**:
  - Rapid domain changes -> cancel previous template request
  - Double-click submit -> prevent multiple submissions
  - Network delay during load -> show loading, then error/retry
  - Authentication state change during goal creation -> handle redirect
- **Permission Issues**:
  - Unauthenticated API calls -> should redirect to login (handled by App)
  - Insufficient permissions for goal creation -> show API error
  - Token expired during session -> handle 401 response
- **Browser/Device**:
  - Safari date input compatibility
  - Mobile touch targets (min 48x48px)
  - Reduced motion preferences
  - High contrast mode
  - Zoom levels (200%)
- **Network Conditions**:
  - Offline state -> catch network errors, show user-friendly message
  - Slow 3G -> spinners visible, timeouts handled
  - Intermittent connectivity -> retry mechanism (if implemented)
  - Request timeout -> show error after timeout period

## 8. Security Concerns
- **Authentication & Authorization**:
  - Verify withCredentials flag on all API requests
  - Check that unauthenticated users cannot access protected routes
  - Ensure tokens are stored securely (HttpOnly cookies, not localStorage)
  - Verify password fields are masked in login/signup (not in scope but note)
- **Input Validation & Injection**:
  - Sanitize user input before display (goal title/description) to prevent XSS
  - Validate domain parameter in fetchGoalTemplatesByDomain to prevent path traversal
  - Ensure API endpoints are not exposed to injection (backend responsibility, but frontend should not facilitate)
- **Data Exposure**:
  - Check that sensitive user data (email, ID) is not leaked in console logs
  - Verify that error messages do not expose stack traces or internal details
  - Ensure goals data is only visible to authenticated user
- **CSRF Protection**:
  - Verify that API calls include CSRF tokens if required by backend (withCredentials helps)
- **Security Headers**:
  - Confirm that app is served with secure headers (CSP, HSTS, etc.) - deployment concern
- **Dependencies**:
  - Check for known vulnerabilities in npm packages (run audit)

## 9. Performance Testing
- **Rendering Performance**:
  - Goal list with 100+ items should render without blocking UI (virtual scrolling if needed)
  - Complex goal creation page should load within 2s on 3G
- **API Performance**:
  - Mock delayed API responses (2s) -> loading states should display
  - Timeout thresholds: consider 5s for API calls
- **Resource Loading**:
  - Image optimization: empty.png and empty_dark.png should be compressed
  - Lazy load non-critical assets if applicable
- **Bundle Size**:
  - Monitor impact of new dependencies (if any)
  - Code splitting: routes should load lazily (current implementation loads all pages)
- **Memory Leaks**:
  - Check for unsubscribe on observables (if any)
  - Cleanup timeouts and intervals (setTimeout in goal success handled)
- **Frame Rate**:
  - Animations/transitions should maintain 60fps
  - Avoid layout thrashing

## 10. Regression Testing
- **Existing Features**:
  - Login/Signup pages still function correctly
  - Theme toggle (dark/light) still works
  - Navigation between existing pages unaffected
  - Logo and branding elements intact
  - Footer and header (if present) still visible
- **Dependencies**:
  - React version compatibility
  - UI component library (shadCN/ui) still functions
  - Lucide icons render correctly
  - Redux store integration (user slice) still works
- **API Contracts**:
  - Backend API endpoints unchanged for existing functionality
  - Response formats match frontend expectations
  - Error handling consistent
- **User Flows**:
  - Complete goal creation flow from template/custom to home display
  - Goal appears in home list after creation
  - Navigation back to home from goal creation works
  - Error states in goal creation do not break app flow
- **Cross-browser**:
  - Test in Chrome, Firefox, Safari latest versions
  - Mobile Safari and Chrome on iOS/Android
- **Accessibility**:
  - Keyboard navigation still works
  - ARIA labels present
  - Color contrast ratios met (WCAG AA)

## 11. Release Readiness
### PASS Criteria:
- [ ] All critical and high-priority test cases pass
- [ ] No critical or high-severity bugs remain open
- [ ] Regression testing passed on core functionality (login, nav, theme)
- [ ] Performance benchmarks met: goal creation page loads <3s on 3G, home page with 50 goals renders <2s
- [ ] Security vulnerabilities addressed: no XSS, auth bypass, or data leaks
- [ ] Accessibility manual testing passes (keyboard navigation, screen reader basics)
- [ ] Cross-browser testing passes on target browsers
- [ ] Bundle size increase <10% if new dependencies added
- [ ] Console errors/warnings resolved (except known third-party)

### FAIL Criteria:
- [ ] Any critical test case fails (authentication, goal creation, data display)
- [ ] Security high-severity issue found (auth bypass, XSS, data exposure)
- [ ] Performance degradation >50% on key user flows
- [ ] Regression in existing core features (login, signup, theme)
- [ ] Accessibility blocking issue (keyboard trap, missing labels)
- [ ] Major UI layout breakage in target browsers

### Sign-offs:
- QA Lead: ______________________ Date: __________
- Development Lead: ______________________ Date: __________
- Product Manager: ______________________ Date: __________

## 12. Testing Tools & Setup
- Unit/Integration Tests: Vitest + React Testing Library
- End-to-End Tests: Cypress (optional for critical paths)
- Visual Regression: Chromatic or Percy (optional)
- Accessibility: axe-core
- Performance: Lighthouse CI
- Test Data Mocking: MSW (Mock Service Worker) or Vitest mocks

## 13. Test Execution Schedule
- Day 1: Smoke test, environment setup
- Day 2: Functional testing (App, GoalCreationPage, Home)
- Day 3: Edge case and security testing
- Day 4: Performance and accessibility testing
- Day 5: Regression testing and bug verification
- Day 6: Fix verification and final sign-off
- Day 7: Release readiness meeting

---
*Test Plan Version: 1.1*
*Last Updated: 2026-08-21*
*Components Covered: App.tsx, GoalCreationPage.tsx, Home.tsx, goals.ts*