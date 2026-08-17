## Plan: Goal creation frontend experience

The frontend should mirror the polished auth flow already present by adding a goal-creation experience that feels cohesive, secure, and visually consistent. The plan is to wire the existing backend goal endpoints into a new set of React pages/components, reuse the current shadcn-style UI, and keep the auth/session handling aligned with the current Redux and route setup.

### 1. Review and align backend contract
1. Confirm the backend goal endpoints and request/response DTOs that will be used from the frontend.
2. Note that the app currently supports:
   - GET /api/goals/domains for domain cards
   - GET /api/goals/{domain}?domain=... for templates by domain
   - POST /api/goals/create for template-based goal creation
   - POST /api/goals/create/custom for custom goal creation
3. Use the current auth flow and cookie-based session handling from the existing login/signup implementation.

### 2. Design the goal experience UI
1. Add a goal creation entry point from the home/dashboard area, using the same card-based visual language as the auth pages.
2. Create a multi-step or single-page flow with:
   - domain selection
   - template selection per domain
   - form fields for target date and hours per day
   - custom-goal fallback form
3. Keep the experience visually consistent with the current auth screens by reusing the same Card, Input, Button, Label, and dark/light theme patterns.

### 3. Implement frontend state and API integration
1. Add a small goal API helper module for request/response handling.
2. Create components for:
   - domain selection cards
   - template cards or list items
   - custom goal form
   - success/empty/loading states
3. Integrate the existing Redux user state so the flow is only available when authenticated.
4. Ensure requests use the same axios-withCredentials pattern already used in auth.

### 4. Update routing and navigation
1. Add routes for a goal creation page and possibly a goal detail/confirmation page.
2. Make the home page button open the new flow rather than a placeholder action.
3. Keep public routes separate from authenticated routes, following the current route structure.

### 5. Polish and verify
1. Improve empty states, loading indicators, and feedback messages.
2. Verify the app builds and the new flow compiles with the existing frontend setup.
3. Confirm the flow works with the current backend endpoints and auth cookie/session behavior.

### Relevant files
- backend/noexcuse/src/main/java/com/syshtum/noexcuse/controller/GoalController.java
- backend/noexcuse/src/main/java/com/syshtum/noexcuse/service/GoalService.java
- backend/noexcuse/src/main/java/com/syshtum/noexcuse/dto/CreateGoalFromTemplateRequestDTO.java
- backend/noexcuse/src/main/java/com/syshtum/noexcuse/dto/CreateCustomGoalRequestDTO.java
- frontend/src/components/login/Login.tsx
- frontend/src/components/signup/Signup.tsx
- frontend/src/components/home/Home.tsx
- frontend/src/App.tsx

### Verification
1. Run the frontend build command to confirm the new UI compiles.
2. Test the auth-protected route flow and the goal creation forms against the running backend.
