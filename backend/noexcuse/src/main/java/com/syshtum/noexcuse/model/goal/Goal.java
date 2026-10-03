package com.syshtum.noexcuse.model.goal;

import com.syshtum.noexcuse.model.roadmap.Roadmap;
import com.syshtum.noexcuse.model.user.User;
import jakarta.persistence.*;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

import java.time.LocalDate;
import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Builder
@Entity
@Table(name = "goals")
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
public class Goal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    @Column(nullable = false, length = 100)
    private String title;

    @Column(nullable = false, length = 1000)
    private String description;

    @Column(name = "custom_description", nullable = true, length = 1000)
    private String customDescription;

    @Column(name = "target_date", nullable = false)
    private LocalDate targetDate;

    @Builder.Default
    private GoalStatus status = GoalStatus.ACTIVE;

    @Min(value = 1, message = "Hours per day must be a positive integer")
    @Max(value = 24, message = "Hours per day cannot exceed 24")
    @Column(name = "hours_per_day", nullable = false)
    private Integer hoursPerDay;

    @Column(name = "difficulty_level", nullable = false)
    private GoalDifficulty difficultyLevel;

    @Column(name = "domain", nullable = false)
    private GoalDomain domain;
    
    @ManyToOne(fetch = FetchType.LAZY, optional = true)
    @JoinColumn(name = "goal_template_id", nullable = true)
    private GoalTemplate goalTemplate;

    @OneToOne (mappedBy = "goal", cascade = CascadeType.ALL, orphanRemoval = true)
    private Roadmap roadmap;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @ManyToOne(fetch = FetchType.LAZY, optional = false) // fetchtype is used to determine if this would be eager or lazy loaded when an entry of goal is loaded
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @PrePersist
    protected void onCreate() {
        if (status == null) {
            status = GoalStatus.ACTIVE;
        }
        createdAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
