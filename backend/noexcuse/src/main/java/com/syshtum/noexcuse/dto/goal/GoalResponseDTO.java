package com.syshtum.noexcuse.dto.goal;

import com.syshtum.noexcuse.model.goal.Goal;
import com.syshtum.noexcuse.model.goal.GoalDifficulty;
import com.syshtum.noexcuse.model.goal.GoalDomain;
import com.syshtum.noexcuse.model.goal.GoalStatus;
import com.syshtum.noexcuse.model.roadmap.Task;

import java.time.LocalDate;
import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class GoalResponseDTO {

    private Long id;
    private String title;
    private String description;
    private String customDescription;
    private LocalDate targetDate;
    private Integer hoursPerDay;
    private GoalDomain domain;
    private GoalStatus status;
    private LocalDateTime createdAt;
    private GoalDifficulty difficultyLevel;
    private Long userId;
    private Integer progress;
    private String nextTaskTitle;
    private Long nextTaskId;
    private Integer nextTaskDurationMinutes;

    public GoalResponseDTO(Goal goal) {
        this.id = goal.getId();
        this.title = goal.getTitle();
        this.description = goal.getDescription();
        this.customDescription = goal.getCustomDescription();
        this.targetDate = goal.getTargetDate();
        this.status = goal.getStatus();
        this.createdAt = goal.getCreatedAt();
        this.difficultyLevel = goal.getDifficultyLevel(); // Get difficulty directly from goal
        this.userId = goal.getUser().getId();
        this.domain = goal.getDomain();
        this.hoursPerDay = goal.getHoursPerDay();
    }
}
