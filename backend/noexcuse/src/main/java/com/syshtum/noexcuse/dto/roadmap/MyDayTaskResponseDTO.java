package com.syshtum.noexcuse.dto.roadmap;

import java.time.LocalDateTime;

import com.syshtum.noexcuse.model.roadmap.Task;
import com.syshtum.noexcuse.model.roadmap.TaskType;
import com.syshtum.noexcuse.model.roadmap.TaskStatus;

public record MyDayTaskResponseDTO(
    Long id,
    String title,
    String description,
    String externalUrl,
    Integer orderIndex,
    Integer estimatedDurationMinutes,
    TaskType type,
    TaskStatus status,
    Long learningUnitId,
    String learningUnitTitle,
    Long goalId,
    String goalTitle,
    String goalDomain,
    LocalDateTime createdAt,
    LocalDateTime updatedAt,
    LocalDateTime completedAt
) {
    public static MyDayTaskResponseDTO fromTask(Task task) {
        var unit = task.getLearningUnit();
        var goal = task.getLearningUnit().getRoadmap().getGoal();
        return new MyDayTaskResponseDTO(
            task.getId(),
            task.getTitle(),
            task.getDescription(),
            task.getExternalUrl(),
            task.getOrderIndex(),
            task.getEstimatedDurationMinutes(),
            task.getType(),
            task.getStatus(),
            unit.getId(),
            unit.getTitle(),
            goal.getId(),
            goal.getTitle(),
            goal.getDomain()!= null ? goal.getDomain().name() : null,
            task.getCreatedAt(),
            task.getUpdatedAt(),
            task.getCompletedAt()
        );
    }
}
