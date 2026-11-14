package com.syshtum.noexcuse.dto.activity;

import java.time.LocalDate;

public record ActivityHistoryResponseDTO(
    LocalDate date,
    Long tasksCompleted,
    Long totalMinutes
) {

}
