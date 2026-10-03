package com.syshtum.noexcuse.model.roadmap;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import com.syshtum.noexcuse.model.goal.Goal;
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
@Table(name = "roadmaps")
public class Roadmap {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @OneToOne(fetch = FetchType.LAZY, optional = true)
    @JoinColumn(name = "goal_id", nullable = true)
    private Goal goal;

    @Builder.Default
    @OneToMany(mappedBy = "roadmap", cascade = CascadeType.ALL, fetch = FetchType.LAZY, orphanRemoval = true)
    private List<LearningUnit> learningUnits = new ArrayList<>();


    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public void addLearningUnit(LearningUnit unit) {
    learningUnits.add(unit);
    unit.setRoadmap(this);
}
    public void removeLearningUnit(LearningUnit unit) {
        learningUnits.remove(unit);
        unit.setRoadmap(null);
    }

    
}