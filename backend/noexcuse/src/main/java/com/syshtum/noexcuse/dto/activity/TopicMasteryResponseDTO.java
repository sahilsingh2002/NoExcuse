package com.syshtum.noexcuse.dto.activity;

import java.time.LocalDateTime;
import com.syshtum.noexcuse.model.activity.TopicHealth;
public record TopicMasteryResponseDTO(
    Long learningUnitId,
    String title,
    Long goalId,
    String goalTitle,
    Long completedTasks,
    Long totalActiveTasks,
    Integer completionPercentage,
    Long totalFocusMinutes,
    LocalDateTime lastPracticedAt,
    Long daysSinceLastPracticed,
    TopicHealth health
) {
    
}
