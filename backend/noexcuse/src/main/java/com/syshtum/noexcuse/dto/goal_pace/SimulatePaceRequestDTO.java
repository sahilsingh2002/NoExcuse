package com.syshtum.noexcuse.dto.goal_pace;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import java.time.LocalDate;
import java.util.List;

public record SimulatePaceRequestDTO(
        @DecimalMin(value = "1", message = "Hours per day must be at least 1")
        @DecimalMax(value = "24", message = "Hours per day cannot exceed 24")
        Double suggestedHoursPerDay,
        LocalDate simulatedTargetDate,
        List<Long> taskIds,
        List<Long> taskIdsToRestore) {
}
