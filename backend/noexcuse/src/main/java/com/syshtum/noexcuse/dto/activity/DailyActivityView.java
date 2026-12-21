package com.syshtum.noexcuse.dto.activity;

import java.time.LocalDate;

public interface DailyActivityView {
    LocalDate getDate();
    Long getTasksCompleted();
    Long getTotalMinutes();
}
