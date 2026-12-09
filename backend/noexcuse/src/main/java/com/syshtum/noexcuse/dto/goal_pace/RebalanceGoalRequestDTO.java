package com.syshtum.noexcuse.dto.goal_pace;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Future;
import java.time.LocalDate;
import java.util.List;

public record RebalanceGoalRequestDTO(
        @DecimalMin(value = "1", message = "Hours per day must be at least 1")
        @DecimalMax(value = "24", message = "Hours per day cannot exceed 24")
        Double newHoursPerDay,

        @Future(message = "New target date must be in the future")
        LocalDate newTargetDate,

        List<Long> taskIdsToSkip,
        List<Long> taskIdsToRestore) {
}