# Edge Case List for Goal Management Feature

## API-Related Edge Cases
1. **Empty Domain List**: API returns empty array for /api/goals/domains
2. **Null Domain Properties**: API returns domain with null/empty displayName, description, etc.
3. **Malformed Domain Response**: API returns unexpected structure or data types
4. **Empty Template List**: API returns empty array for /api/goals/{domain}
5. **Null Template Properties**: API returns template with null/empty required fields
6. **Duplicate Template IDs**: API returns templates with duplicate IDs
7. **Very Large Template List**: API returns hundreds of templates (performance/test)
8. **API Timeout**: Domain or template API calls timeout
9. **API Network Error**: Complete network failure during API calls
10. **API Rate Limiting**: API returns 429 Too Many Requests
11. **API Server Error**: API returns 500 Internal Server Error
12. **API Invalid JSON**: API returns malformed JSON response
13. **API CORS Issues**: API calls blocked by CORS policy
14. **API Endpoint Deprecation**: API endpoint returns 410 Gone or 404 Not Found
15. **API Version Mismatch**: API expects different request/response format

## UI/Interaction Edge Cases
1. **Rapid Domain Switching**: User quickly switches domains multiple times
2. **Rapid Template Selection**: User quickly selects/deselects templates
3. **Click During Loading**: User clicks buttons while loading spinners are shown
4. **Double Click Submit**: User clicks submit button multiple times rapidly
5. **Form Field Paste**: User pastes large content into form fields
6. **Drag and Drop**: User attempts to drag/drop elements (if supported)
7. **Keyboard Navigation**: User navigates form using only keyboard (Tab, Enter, etc.)
8. **Screen Reader Compatibility**: UI works with screen reader software
9. **High Contrast Mode**: UI remains usable in high contrast OS settings
10. **Zoom Levels**: UI functions correctly at various browser zoom levels (50%, 200%)
11. **Responsive Breakpoints**: UI works correctly at mobile, tablet, desktop widths
12. **Orientation Change**: UI adapts to device orientation changes (mobile/tablet)
13. **Background Tab**: App behavior when tab is backgrounded and returned to
14. **Page Refresh During Load**: User refreshes page while API calls are in progress
15. **Back/Forward Navigation**: User uses browser back/forward buttons during flow

## Data Validation Edge Cases
1. **SQL Injection Attempts**: Input containing SQL injection patterns
2. **XSS Attempts**: Input containing script tags or JavaScript
3. **Special Unicode Characters**: Emojis, accented characters, symbols
4. **Extremely Long Strings**: Inputs exceeding typical database field lengths
5. **Whitespace Only Inputs**: Inputs containing only spaces/tabs/newlines
6. **Leading/Trailing Whitespace**: Inputs with extra whitespace that should be trimmed
7. **HTML Entities**: Input containing <, >, &, etc.
8. **JavaScript Events**: Input containing onclick, onload, etc. attributes
9. **Path Traversal**: Input containing ../ or ..\ patterns
10. **Null Bytes**: Input containing null byte characters
11. **Control Characters**: Input containing ASCII control characters (0-31, 127)
12. **Mixed Directional Text**: Right-to-left languages mixed with left-to-right
13. **Invalid Date Formats**: Non-ISO date strings passed to date fields
14. **Future Date Beyond Reasonable**: Dates set far in future (e.g., year 3000)
15. **Past Date with Timezone**: Dates that are past in UTC but present in local timezone

## Business Logic Edge Cases
1. **Domain Case Sensitivity**: Domain lookup works with different cases
2. **Template ID Type Mismatch**: API receives string instead of number for templateId
3. **Hours Per Day Boundary Values**: Testing exactly 1 and 24 hours
4. **Hours Per Day Decimal Values**: Input like 1.5, 8.3 (should be integer)
5. **Target Date Format Variations**: Different valid date formats
6. **Domain Not Found in Enum**: API requests domain that doesn't exist in GoalDomain enum
7. **Template Not Found**: API requests valid templateId that doesn't exist
8. **User Not Found**: Authentication succeeds but user ID not found in database
9. **Concurrent Goal Creation**: Multiple rapid goal creation attempts
10. **Goal Creation During Auth Refresh**: Goal creation while token is being refreshed
11. **Duplicate Goal Titles**: Creating multiple goals with identical titles
12. **Goal Creation with Deactivated Domain**: Attempting to use domain marked as inactive
13. **Goal Creation with Deactivated Template**: Using template marked as inactive
14. **Zero Hours Per Day**: Attempting to set hoursPerDay to 0 (should be blocked)
15. **24 Hours Per Day**: Testing maximum allowed value

## Security Edge Cases
1. **Authentication Bypass**: Attempting to access goal creation without login
2. **Session Fixation**: Attempting to use old/hijacked session
3. **CSRF Attempts**: Cross-site request forgery attempts
4. **Credential Stuffing**: Brute force login attempts (if testing auth)
5. **Permission Escalation**: Regular user attempting admin-only actions
6. **Information Exposure**: Error messages revealing too much detail
7. **Input Reflection**: User input reflected in response without escaping
8. **Redirect Injection**: Manipulating redirect URLs after login/action
9. **Clickjacking**: Attempting to trick user into clicking unintended elements
10. **Data Leakage in Logs**: Sensitive data appearing in application logs
11. **Cache Poisoning**: Attempting to poison API or browser caches
12. **Timing Attacks**: Attempting to infer information from response timing
13. **Parameter Tampering**: Modifying hidden form fields or API parameters
14. **File Upload Attempts**: Attempting to upload files through input fields
15. **Prototype Pollution**: Attempting to inject properties into JavaScript prototypes

## Performance Edge Cases
1. **Slow API Response**: Simulating slow API responses (2+ seconds)
2. **Large Template Rendering**: Rendering 100+ templates in UI
3. **Memory Leak**: Repeatedly creating/destroying goal creation components
4. **Animation Performance**: Ensuring smooth animations/transitions
5. **Initial Load Time**: Time to first meaningful paint on goal creation page
6. **Bundle Size Impact**: Impact of goal creation feature on overall bundle size
7. **CPU Usage**: CPU consumption during form interaction
8. **Network Throttling**: Behavior on slow 3G or offline connections
9. **Concurrent Users**: Simulating multiple users creating goals simultaneously
10. **Long Sessions**: Behavior after leaving page open for extended periods
11. **Rapid State Updates**: Many rapid state updates causing re-renders
12. **Image Loading**: Performance with domain images (if implemented)
13. **Font Loading**: Impact of custom fonts on initial render
14. **Third-party Scripts**: Interaction with analytics, tracking scripts
15. **Extensions Impact**: Behavior with common browser extensions installed

## Compatibility Edge Cases
1. **Browser Versions**: Testing on different versions of Chrome, Firefox, Safari
2. **Mobile Browsers**: Testing on iOS Safari, Android Chrome
3. **Assistive Technologies**: Screen readers, voice control, switch devices
4. **Color Blindness**: Ensuring information is conveyed without color reliance
5. **Reduced Motion**: Respects prefers-reduced-media CSS setting
6. **Forced Colors**: Works with forced colors mode
7. **Touch Targets**: Adequate touch target size for mobile devices
8. **Hover States**: Proper fallback for touch devices without hover
9. **Print Stylesheet**: Print version of goal creation page (if applicable)
10. **Internationalization**: Readiness for future i18n/l10n efforts
11. **Right-to-Left Languages**: Layout works in RTL directions (if implemented)
12. **Font Scaling**: Works with increased browser/font size settings
13. **CSS Grid/Flexbox Fallback**: Graceful degradation for older browsers
14. **JavaScript Disabled**: Basic functionality or appropriate message when JS off
15. **Cookies Disabled**: Functionality when cookies are blocked/deleted