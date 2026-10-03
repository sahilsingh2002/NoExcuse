package com.syshtum.noexcuse.dto.goal;

import com.syshtum.noexcuse.model.goal.GoalDomain;
import jakarta.validation.constraints.*;
import java.time.LocalDate;

public record CreateGoalTemplateDTO(

    @NotBlank(message = "Title is required")
    @Size(
        min = 3,
        max = 100,
        message = "Title must be between 3 and 100 characters"
    )
    String title,

    @NotBlank(message = "Description is required")
    @Size(
        min = 10,
        max = 1000,
        message = "Description must be between 10 and 1000 characters"
    )
    String description,

    @NotNull(message = "Domain is required") GoalDomain domain,

    @NotNull(message = "Target date is required")
    @FutureOrPresent(message = "Target date must be in the future or present")
    LocalDate targetDate,

    @NotNull(message = "Hours per day is required")
    @Min(value = 1, message = "Hours per day must be a positive integer")
    @Max(value = 24, message = "Hours per day cannot exceed 24")
    Integer hoursPerDay
) {}
