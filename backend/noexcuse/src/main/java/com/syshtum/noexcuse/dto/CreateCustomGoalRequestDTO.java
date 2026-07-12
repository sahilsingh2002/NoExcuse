package com.syshtum.noexcuse.dto;
import java.time.LocalDate;
import com.syshtum.noexcuse.model.goal.GoalDomain;

public record CreateCustomGoalRequestDTO(

    String title,
    String description,
    GoalDomain domain,
    LocalDate targetDate,
    Integer hoursPerDay

) {}
