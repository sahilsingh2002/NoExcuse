package com.syshtum.noexcuse.dto.activity;

import java.time.LocalDateTime;

public record UnitTaskStatsDTO(
    Long learningUnitId,
    String title,
    Long goalId,
    String goalTitle,
    Long completedTasks,
    Long totalActiveTasks,
    LocalDateTime lastCompletedAt,
    LocalDateTime lastFailedRecallAt,
    LocalDateTime lastPassedRecallAt
) {
};