package com.syshtum.noexcuse.dto.goal;

import jakarta.validation.constraints.NotNull;
import com.syshtum.noexcuse.model.roadmap.TaskStatus;

public record UpdateTaskStatusDTO(@NotNull TaskStatus status, Integer duration, Boolean recallPassed) {
}
