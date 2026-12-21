package com.syshtum.noexcuse.dto.activity;

import java.util.List;

public record TopicStatsSnapshot(
    List<UnitTaskStatsDTO> taskStats,
    List<UnitPracticeStatsDTO> practiceStats
) {
}
