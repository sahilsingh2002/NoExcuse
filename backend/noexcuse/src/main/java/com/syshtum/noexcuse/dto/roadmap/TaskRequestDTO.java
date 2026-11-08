package com.syshtum.noexcuse.dto.roadmap;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import com.syshtum.noexcuse.model.roadmap.TaskStatus;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Max;
import com.syshtum.noexcuse.model.roadmap.TaskType;
import com.syshtum.noexcuse.model.roadmap.Task;

public record TaskRequestDTO(
    @NotBlank(message = "Title is required")
    @Size(min = 3, max = 100, message = "Title must be between 3 and 100 characters")
    String title, 
    @Size(min = 0, max = 1000, message = "Description must be between 0 and 1000 characters")
    String description, 
    TaskStatus status,
    @NotNull(message = "Estimated duration is required")
    @Min(value = 1, message = "Estimated duration must be a positive integer")
    @Max(value = 1440, message = "Estimated duration cannot exceed 1440 minutes")
    Integer estimatedDurationMinutes,

    @Size(min = 0, max = 255, message = "External URL must be between 0 and 255 characters")
    String externalUrl,

    @NotNull(message = "Type is required")
    TaskType type
) {

    public Task toTask(int orderIndex) {
        Task task = new Task();
        task.setTitle(title);
        task.setDescription(description);
        task.setStatus(this.status != null ? this.status : TaskStatus.TODO);        
        task.setEstimatedDurationMinutes(estimatedDurationMinutes);
        task.setExternalUrl(externalUrl);
        task.setType(type);
        task.setOrderIndex(orderIndex);
        return task;
    }
}
