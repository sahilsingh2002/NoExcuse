package com.syshtum.noexcuse.dto.goal;
import java.time.LocalDate;
import com.syshtum.noexcuse.model.goal.GoalDomain;

public record CreateCustomGoalRequestDTO(

    String title,
    String description,
    String customDescription,
    GoalDomain domain,
    LocalDate targetDate,
    Integer hoursPerDay

) {}
