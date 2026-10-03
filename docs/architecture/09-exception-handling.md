# Exception Handling in Spring Boot

This document outlines the standard pattern for exception handling in the NoExcuse application, specifically focusing on the difference between Checked and Unchecked exceptions, and how exceptions bubble up to the controller layer.

## 1. Unchecked Exceptions (RuntimeExceptions)

In this project, custom exceptions (like `BadRequestException`, `NotFoundException`, `ForbiddenException`) extend `RuntimeException`. 

**Rule:** You **DO NOT** need to use the `throws` keyword in method signatures for Unchecked Exceptions.

### Example in Service:
```java
// CORRECT: No 'throws' declaration needed in the signature
public RoadmapResponseDTO createRoadmapForGoal(Long goalId, User user) {
    Goal goal = goalRepository.findById(goalId).orElse(null);
    if (goal == null) {
        throw new BadRequestException("Goal not found");
    }
    // ...
}
```

### Example in Controller:
```java
// CORRECT: No 'throws' declaration needed here either
@PostMapping("/{goalId}/roadmap")
public ResponseEntity<RoadmapResponseDTO> createRoadmap(...) {
    // If the service throws a BadRequestException, it passes right through here.
    return ResponseEntity.ok(roadmapService.createRoadmapForGoal(goalId, user));
}
```

## 2. Checked Exceptions

Checked exceptions (like `IOException` or `SQLException`) **DO** require the `throws` keyword. The Java compiler forces you to declare them, which in turn forces the caller to wrap the method in a `try/catch` block.

**Best Practice:** Avoid using Checked Exceptions for business logic. Stick to `RuntimeException` so your method signatures remain clean.

## 3. The Exception Flow (Bubbling Up)

When a `RuntimeException` is thrown deep inside a service, here is exactly what happens:

1. **Service Layer:** `BadRequestException` is thrown.
2. **Controller Layer:** The exception is ignored by the controller (it "bubbles up" right through it).
3. **Spring Framework:** Spring intercepts the unhandled exception.
4. **Global Exception Handler (`@RestControllerAdvice`):** Spring routes the exception to a centralized global handler class.
5. **HTTP Response:** The Global Handler translates the Java Exception into a clean JSON HTTP Response (e.g., `400 Bad Request` with an error message) and sends it back to the frontend.

### Benefits of this Pattern:
* **Clean Code:** Controllers and Services aren't cluttered with `throws` declarations or excessive `try/catch` blocks.
* **Centralized Logic:** All HTTP error formatting happens in one single `@RestControllerAdvice` file, ensuring API error responses are 100% consistent across the entire application.
