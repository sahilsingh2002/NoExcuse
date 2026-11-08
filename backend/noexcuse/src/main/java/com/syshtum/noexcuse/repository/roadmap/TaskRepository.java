package com.syshtum.noexcuse.repository.roadmap;

import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import com.syshtum.noexcuse.model.roadmap.Task;
import java.time.LocalDate;
import com.syshtum.noexcuse.model.roadmap.TaskStatus;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByLearningUnitIdOrderByOrderIndexAsc(Long learningUnitId);

    @Query("SELECT DISTINCT CAST(t.completedAt AS LocalDate) FROM Task t WHERE t.learningUnit.roadmap.goal.user.id = :userId AND t.status = 'COMPLETED' AND t.completedAt IS NOT NULL ORDER BY CAST(t.completedAt AS LocalDate) DESC")
    List<LocalDate> findCompletedDatesByUserId(Long userId);

    long countByLearningUnitIdAndStatus(Long learningUnitId, TaskStatus status);

    long countByLearningUnitRoadmapGoalId(Long goalId);

    long countByLearningUnitRoadmapGoalIdAndStatus(Long goalId, TaskStatus status);

    Task findFirstByLearningUnitRoadmapGoalIdAndStatusNotOrderByLearningUnitOrderIndexAscOrderIndexAsc(long goalId,
            TaskStatus status);
    
    @Query("""
            SELECT t FROM Task t
    JOIN FETCH t.learningUnit l
    JOIN FETCH l.roadmap r
    JOIN FETCH r.goal g
    WHERE g.user.id = :userId
      AND (
        (t.status = com.syshtum.noexcuse.model.roadmap.TaskStatus.COMPLETED AND t.completedAt >= :startOfDay)
        OR t.status != com.syshtum.noexcuse.model.roadmap.TaskStatus.COMPLETED
      )
    ORDER BY 
      CASE t.status
        WHEN com.syshtum.noexcuse.model.roadmap.TaskStatus.IN_PROGRESS THEN 1
        WHEN com.syshtum.noexcuse.model.roadmap.TaskStatus.TODO THEN 2
        WHEN com.syshtum.noexcuse.model.roadmap.TaskStatus.COMPLETED THEN 3
        ELSE 4
      END,
      g.id ASC,
      l.orderIndex ASC,
      t.orderIndex ASC
            """)
    List<Task> findMyDayTasks(@Param("userId")Long userId, @Param("startOfDay") LocalDateTime startOfDay, Pageable pageable);

}
