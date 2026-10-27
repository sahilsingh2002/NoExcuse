package com.syshtum.noexcuse.model.roadmap;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity 
@AllArgsConstructor 
@Getter 
@Setter
@NoArgsConstructor
@Builder 
@Table(name = "learning_units")
public class LearningUnit {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "title")
    private String title;
    
    @Column(name = "description")
    private String description;
    
    @Column(name = "order_index")
    private Integer orderIndex;

    @Column(name = "estimated_hours")
    private Double estimatedHours;

    @Column(name = "target_days")
    private Integer targetDays;
    
    @Column(name = "is_completed", nullable = false)
    @Builder.Default
    private Boolean isCompleted = false;

    @ManyToOne(fetch = FetchType.LAZY, optional = true)
    @JoinColumn(name = "roadmap_id", nullable = true)
    private Roadmap roadmap;

    @OneToMany(mappedBy = "learningUnit", cascade = CascadeType.ALL, fetch = FetchType.LAZY, orphanRemoval = true)
    @Builder.Default
    private List<Task> tasks = new ArrayList<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public void addTask(Task task) {
        tasks.add(task);
        task.setLearningUnit(this);
    }

    public void removeTask(Task task) {
        tasks.remove(task);
        task.setLearningUnit(null);
    }

    public void clearTasks() {
        tasks.forEach(task -> task.setLearningUnit(null));
        tasks.clear();
    }
}
