package com.syshtum.noexcuse.dto;

import com.syshtum.noexcuse.model.goal.Goal;
import com.syshtum.noexcuse.model.goal.GoalDifficulty;
import com.syshtum.noexcuse.model.goal.GoalDomain;
import com.syshtum.noexcuse.model.goal.GoalStatus;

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
    private LocalDate targetDate;
    private Integer hoursPerDay;
    private GoalDomain domain;
    private GoalStatus status;
    private LocalDateTime createdAt;
    private GoalDifficulty difficultyLevel;
    private Long userId;

    public GoalResponseDTO(Goal goal) {
        this.id = goal.getId();
        this.title = goal.getTitle();
        this.description = goal.getDescription();
        this.targetDate = goal.getTargetDate();
        this.status = goal.getStatus();
        this.createdAt = goal.getCreatedAt();
        this.difficultyLevel = goal.getGoalTemplate().getDifficultyLevel();
        this.userId = goal.getUser().getId();
    } // TODO: this will have a template, I will need to get difficulty from template, and serve in difficulty level.
}
