package com.syshtum.noexcuse.dto.roadmap;

import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Max;
import com.syshtum.noexcuse.model.roadmap.TaskStatus;
import com.syshtum.noexcuse.model.roadmap.TaskType;
import com.syshtum.noexcuse.model.roadmap.Task;
import java.util.Optional;

public record UpdateTaskRequestDTO(
        @Size(min = 3, max = 100, message = "Title must be between 3 and 100 characters") String title,
        @Size(min = 0, max = 1000, message = "Description must be between 0 and 1000 characters") String description,
        TaskStatus status,
        @Min(value = 1, message = "Estimated duration must be a positive integer") @Max(value = 1440, message = "Estimated duration cannot exceed 1440 minutes") Integer estimatedDurationMinutes,

        @Size(min = 0, max = 255, message = "External URL must be between 0 and 255 characters") String externalUrl,

        TaskType type) {
    public void applyTo(Task task) {
        Optional.ofNullable(title).filter(t -> !t.isBlank()).ifPresent(task::setTitle);
        Optional.ofNullable(description).ifPresent(task::setDescription);
        Optional.ofNullable(estimatedDurationMinutes).ifPresent(task::setEstimatedDurationMinutes);
        Optional.ofNullable(externalUrl).ifPresent(task::setExternalUrl);
        Optional.ofNullable(type).ifPresent(task::setType);
        Optional.ofNullable(status).ifPresent(task::setStatus);
    }

}
