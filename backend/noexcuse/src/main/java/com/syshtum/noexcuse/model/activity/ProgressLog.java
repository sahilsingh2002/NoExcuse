package com.syshtum.noexcuse.model.activity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.JoinColumn;

import java.time.LocalDateTime;

import jakarta.persistence.Table;
import jakarta.persistence.Index;
import com.syshtum.noexcuse.model.user.User;
import jakarta.persistence.FetchType;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.Builder;
@Entity 
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Table(name = "progress_logs", indexes = {
    @Index(name = "idx_progres_user_completed", columnList = "user_id, completed_at"),
    @Index(name = "idx_progress_user_unit", columnList = "user_id, learning_unit_id")
})
public class ProgressLog {
    @Id 
    @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY) 
    @JoinColumn(name="user_id", nullable=false)
    private User user;

    private Long taskId;
    private Long goalId;
    private Long learningUnitId;
    private String taskTitle;
    private Integer durationMinutes;
    private LocalDateTime completedAt;
    private Integer estimatedDurationMinutes;


}
