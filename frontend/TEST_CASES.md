# Test Cases for Goal Management Feature

## Test Case ID: TC-GOAL-001
**Title:** Authentication Check on App Load
**Description:** Verify that the app checks authentication status on load and redirects appropriately.
**Preconditions:** 
- User is not logged in
- Backend /api/authenticate endpoint returns 401 or empty user
**Test Steps:**
1. Load the application
2. Observe the authentication check call to /api/authenticate
3. Verify redirect to login page occurs
**Expected Result:** User is redirected to /login page
**Priority:** High

## Test Case ID: TC-GOAL-002
**Title:** Authenticated User Redirect to Home
**Description:** Verify that authenticated users are redirected to home page.
**Preconditions:** 
- User is logged in
- Backend /api/authenticate endpoint returns valid user data
**Test Steps:**
1. Load the application
2. Observe the authentication check call
3. Verify user remains on or is redirected to home page
**Expected Result:** User sees home page with welcome message
**Priority:** High

## Test Case ID: TC-GOAL-003
**Title:** Home Page Display
**Description:** Verify home page elements are displayed correctly.
**Preconditions:** 
- User is authenticated and on home page
**Test Steps:**
1. Navigate to /home page
2. Verify welcome message with user name is displayed
3. Verify "Create a goal" button is visible and enabled
**Expected Result:** Welcome message and button are present
**Priority:** Medium

## Test Case ID: TC-GOAL-004
**Title:** Navigation to Goal Creation Page
**Description:** Verify navigation from home to goal creation page works.
**Preconditions:** 
- User is on home page
**Test Steps:**
1. Click "Create a goal" button
2. Verify navigation to /goals/create occurs
**Expected Result:** Goal creation page is loaded
**Priority:** High

## Test Case ID: TC-GOAL-005
**Title:** Goal Domains Loading
**Description:** Verify goal domains are loaded from API and displayed.
**Preconditions:** 
- User is on goal creation page
- Backend /api/goals/domains endpoint returns valid domain list
**Test Steps:**
1. Observe API call to /api/goals/domains on page load
2. Verify domain buttons are displayed for each domain
3. Verify first domain is selected by default
**Expected Result:** Domain buttons display correct names and descriptions; first domain selected
**Priority:** High

## Test Case ID: TC-GOAL-006
**Title:** Domain Selection
**Description:** Verify selecting a domain loads templates for that domain.
**Preconditions:** 
- User is on goal creation page
- Domains are loaded
**Test Steps:**
1. Click on a different domain button
2. Observe API call to /api/goals/{domain} 
3. Verify templates for selected domain are loaded and displayed
**Expected Result:** Templates update to match selected domain; loading state shown during fetch
**Priority:** High

## Test Case ID: TC-GOAL-007
**Title:** Empty Template List Handling
**Description:** Verify UI handles case when domain has no templates.
**Preconditions:** 
- User is on goal creation page
- Backend returns empty array for domain templates
**Test Steps:**
1. Select a domain that returns empty template list
2. Verify UI shows "No templates are available for this domain yet" message
**Expected Result:** Informative message displayed in template section
**Priority:** Medium

## Test Case ID: TC-GOAL-008
**Title:** Template Selection
**Description:** Verify user can select a goal template.
**Preconditions:** 
- User is on goal creation page
- Templates are loaded for selected domain
**Test Steps:**
1. Click on a template button
2. Verify template is highlighted as selected
3. Verify selected template ID is stored
**Expected Result:** Selected template appears visually distinct; template ID stored in state
**Priority:** High

## Test Case ID: TC-GOAL-009
**Title:** Custom Goal Mode Toggle
**Description:** Verify toggling between template and custom goal modes.
**Preconditions:** 
- User is on goal creation page
**Test Steps:**
1. Click "Create custom goal" button
2. Verify custom goal form appears
3. Click "Use a template" button
4. Verify template selection UI reappears
**Expected Result:** UI switches between modes correctly; form resets appropriately
**Priority:** Medium

## Test Case ID: TC-GOAL-010
**Title:** Custom Goal Form Validation - Required Fields
**Description:** Verify form validation for required fields in custom goal mode.
**Preconditions:** 
- User is in custom goal mode
**Test Steps:**
1. Leave title field empty
2. Leave description field empty
3. Attempt to submit form
4. Verify submit button is disabled
5. Fill in title only
6. Attempt to submit
7. Verify submit button remains disabled
8. Fill in both title and description
9. Verify submit button becomes enabled
**Expected Result:** Submit button disabled until all required fields filled
**Priority:** High

## Test Case ID: TC-GOAL-011
**Title:** Custom Goal Form Validation - Target Date
**Description:** Verify target date validation (must be today or future).
**Preconditions:** 
- User is in custom goal mode with valid title and description
**Test Steps:**
1. Set target date to yesterday's date
2. Verify HTML date input prevents past dates (min attribute)
3. Attempt to submit via API mock (if testing API directly)
4. Verify API returns validation error for past date
**Expected Result:** UI prevents past dates; API validates and rejects past dates
**Priority:** High

## Test Case ID: TC-GOAL-012
**Title:** Custom Goal Form Validation - Hours Per Day
**Description:** Verify hours per day validation (1-24 range).
**Preconditions:** 
- User is in custom goal mode with valid title, description, and date
**Test Steps:**
1. Set hours per day to 0
2. Verify input rejects or corrects value (min=1)
3. Set hours per day to 25
4. Verify input rejects or corrects value (max=24)
5. Set valid value (e.g., 2)
6. Verify submit button enabled
**Expected Result:** Input enforces 1-24 range; submit button enabled for valid values
**Priority:** High

## Test Case ID: TC-GOAL-013
**Title:** Custom Goal Submission Success
**Description:** Verify successful custom goal creation.
**Preconditions:** 
- User is in custom goal mode with all valid fields
- Backend /api/goals/create/custom endpoint returns success
**Test Steps:**
1. Fill in valid title, description, select domain, set target date, set hours per day
2. Click "Create goal" button
3. Verify loading state appears on button
4. Verify API call to /api/goals/create/custom with correct payload
5. Verify success message displayed
6. Verify redirect to home page after delay
**Expected Result:** Goal created successfully; user redirected to home
**Priority:** High

## Test Case ID: TC-GOAL-014
**Title:** Custom Goal Submission Error Handling
**Description:** Verify error handling when custom goal creation fails.
**Preconditions:** 
- User is in custom goal mode with valid fields
- Backend returns error response
**Test Steps:**
1. Fill in valid form fields
2. Click "Create goal" button
3. Mock API to return error (e.g., 500 or validation error)
4. Verify error message displayed
5. Verify submit button re-enables after error
**Expected Result:** Error message shown; user can retry submission
**Priority:** High

## Test Case ID: TC-GOAL-015
**Title:** Goal from Template Submission Success
**Description:** Verify successful goal creation from template.
**Preconditions:** 
- User is in template mode with template selected
- Backend /api/goals/create endpoint returns success
**Test Steps:**
1. Select a domain
2. Wait for templates to load
3. Select a template
4. Set target date and hours per day
5. Click "Create goal" button
6. Verify loading state
7. Verify API call to /api/goals/create with correct payload
8. Verify success message and redirect
**Expected Result:** Goal created from template; user redirected to home
**Priority:** High

## Test Case ID: TC-GOAL-016
**Title:** Goal from Template Submission - No Template Selected
**Description:** Verify validation when no template is selected.
**Preconditions:** 
- User is in template mode
- No template selected
**Test Steps:**
1. Set target date and hours per day
2. Attempt to submit form
3. Verify submit button is disabled
4. Select a template
5. Verify submit button enables
**Expected Result:** Submit button disabled until template selected
**Priority:** High

## Test Case ID: TC-GOAL-017
**Title:** Network Failure Handling - Domain Load
**Description:** Verify UI handles network failure when loading domains.
**Preconditions:** 
- User is on goal creation page load
**Test Steps:**
1. Mock /api/goals/domains API to fail (timeout or error)
2. Observe error handling
3. Verify error message displayed
**Expected Result:** Graceful error handling; user informed of issue
**Priority:** Medium

## Test Case ID: TC-GOAL-018
**Title:** Network Failure Handling - Template Load
**Description:** Verify UI handles network failure when loading templates.
**Preconditions:** 
- User has selected a domain
**Test Steps:**
1. Select a domain
2. Mock /api/goals/{domain} API to fail
3. Verify error state or fallback UI
**Expected Result:** Appropriate error handling; user can try again
**Priority:** Medium

## Test Case ID: TC-GOAL-019
**Title:** Network Failure Handling - Goal Submission
**Description:** Verify UI handles network failure during goal submission.
**Preconditions:** 
- User has filled valid form
**Test Steps:**
1. Attempt to submit goal
2. Mock API to fail during submission
3. Verify error message displayed
4. Verify submit button re-enables
**Expected Result:** Error shown; user can retry
**Priority:** High

## Test Case ID: TC-GOAL-020
**Title:** Form Reset on Navigation Away
**Description:** Verify form state doesn't persist incorrectly when navigating away.
**Preconditions:** 
- User has partially filled goal creation form
**Test Steps:**
1. Fill in some form fields
2. Navigate to home page
3. Navigate back to goal creation page
4. Verify form state (should reset or persist based on design)
**Expected Result:** Based on requirements - likely form should reset on navigation away
**Priority:** Low

## Test Case ID: TC-GOAL-021
**Title:** Rapid Submission Prevention
**Description:** Verify double-click protection on submit button.
**Preconditions:** 
- User has valid form ready
**Test Steps:**
1. Click submit button rapidly multiple times
2. Verify API is called only once or loading state prevents multiple submissions
**Expected Result:** Only one submission attempt despite multiple clicks
**Priority:** Medium

## Test Case ID: TC-GOAL-022
**Title:** Special Characters in Input
**Description:** Verify handling of special characters in goal title/description.
**Preconditions:** 
- User in custom goal mode
**Test Steps:**
1. Enter special characters (e.g., <script>, quotes, emojis) in title and description
2. Submit form
3. Verify API accepts or properly handles/escapes the characters
**Expected Result:** Appropriate handling to prevent XSS; data preserved correctly
**Priority:** Medium (Security)

## Test Case ID: TC-GOAL-023
**Title:** Very Long Input Handling
**Description:** Verify behavior with extremely long title/description.
**Preconditions:** 
- User in custom goal mode
**Test Steps:**
1. Enter very long string (e.g., 1000+ characters) in title and/or description
2. Attempt to submit
3. Verify validation or truncation occurs appropriately
**Expected Result:** Either prevented by maxlength attribute or handled gracefully by API
**Priority:** Low

## Test Case ID: TC-GOAL-024
**Title:** Browser Back Button After Creation
**Description:** Verify behavior when using browser back after goal creation.
**Preconditions:** 
- User has just created a goal and been redirected to home
**Test Steps:**
1. Click browser back button
2. Verify navigation and page state
**Expected Result:** Either returns to goal creation page (with clean form) or shows appropriate message
**Priority:** Low

## Test Case ID: TC-GOAL-025
**Title:** API Authentication Requirement
**Description:** Verify that goal creation endpoints require authentication.
**Preconditions:** 
- No authentication token/session
**Test Steps:**
1. Attempt to call goal creation APIs directly (without auth)
2. Verify API returns unauthorized error
**Expected Result:** 401 Unauthorized response for unauthenticated requests
**Priority:** High (Security)