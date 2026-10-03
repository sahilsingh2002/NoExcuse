package com.syshtum.noexcuse.dto.goal;

import java.time.LocalDate;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record CreateGoalFromTemplateRequestDTO(
    Long goalTemplateId,
    String customDescription,

    @FutureOrPresent(message = "Target date must be in the future or present")
    LocalDate targetDate,

    @NotNull
    @Min(1)
    @Max(24)
    Integer hoursPerDay
) {}
