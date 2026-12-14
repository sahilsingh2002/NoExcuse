package com.syshtum.noexcuse.dto.goal_pace;

import java.time.LocalDate;
import java.util.List;
import lombok.Builder;
import com.syshtum.noexcuse.dto.roadmap.TaskResponseDTO;

@Builder
public record GoalPaceResponseDTO(
        Long goalId,
        GoalPaceStatus status,
        Long daysRemaining,
        Double remainingWorkHours,
        Double currentHoursPerDay,
        Double requiredHoursPerDay,
        LocalDate projectedCompletionDate,
        Long pastSkippedDays,
        RebalanceOptions options,
        List<TaskResponseDTO> skippedTasks,
        Double paceMultiplier
) {
    public record RebalanceOptions(
            Double suggestedHoursPerDay, // Sprint option
            LocalDate suggestedExtendedDate, // Extend option
            Double prunableDrillHours, // Trim option: total hours in non-core tasks
            Integer prunableTaskCount, // Trim option: count of prunable tasks
            List<TaskResponseDTO> prunableTasks // Trim option: list of prunable tasks
    ) {
    }

    public enum GoalPaceStatus {
        ON_TRACK,
        BEHIND,
        DEADLINE_AT_RISK
    }
}
