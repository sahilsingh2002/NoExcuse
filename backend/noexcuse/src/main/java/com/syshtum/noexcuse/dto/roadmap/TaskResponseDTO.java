package com.syshtum.noexcuse.dto.roadmap;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

import com.syshtum.noexcuse.model.roadmap.Task;
import com.syshtum.noexcuse.model.roadmap.TaskStatus;
import com.syshtum.noexcuse.model.roadmap.TaskType;

import lombok.AllArgsConstructor;

@Getter 
@Setter 
@NoArgsConstructor 
@AllArgsConstructor 
public class TaskResponseDTO {
    private Long id;
    private String title;
    private String description;
    private String externalUrl;
    private Integer orderIndex;
    private Integer estimatedDurationMinutes;
    private TaskType type;
    private TaskStatus status;
    private Long learningUnitId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public TaskResponseDTO(Task task) {
        this.id = task.getId();
        this.title = task.getTitle();
        this.description = task.getDescription();
        this.externalUrl = task.getExternalUrl();
        this.orderIndex = task.getOrderIndex();
        this.estimatedDurationMinutes = task.getEstimatedDurationMinutes();
        this.type = task.getType();
        this.status = task.getStatus();
        this.learningUnitId = task.getLearningUnit().getId();
        this.createdAt = task.getCreatedAt();
        this.updatedAt = task.getUpdatedAt();
    }
}
