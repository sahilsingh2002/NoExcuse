package com.syshtum.noexcuse.repository.roadmap;

import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import com.syshtum.noexcuse.model.roadmap.Task;
import java.time.LocalDate;
import com.syshtum.noexcuse.model.roadmap.TaskStatus;

import jakarta.transaction.Transactional;

import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {
  List<Task> findByLearningUnitIdOrderByOrderIndexAsc(Long learningUnitId);

  @Query("SELECT DISTINCT CAST(t.completedAt AS LocalDate) FROM Task t WHERE t.learningUnit.roadmap.goal.user.id = :userId AND t.status = 'COMPLETED' AND t.completedAt IS NOT NULL ORDER BY CAST(t.completedAt AS LocalDate) DESC")
  List<LocalDate> findCompletedDatesByUserId(Long userId);

  long countByLearningUnitIdAndStatusIn(Long learningUnitId, List<TaskStatus> statuses);

  long countByLearningUnitRoadmapGoalId(Long goalId);

  long countByLearningUnitRoadmapGoalIdAndStatusIn(Long goalId, List<TaskStatus> statuses);

  Task findFirstByLearningUnitRoadmapGoalIdAndStatusInOrderByLearningUnitOrderIndexAscOrderIndexAsc(long goalId,
      List<TaskStatus> statuses);

  @Query("""
              SELECT t FROM Task t
      JOIN FETCH t.learningUnit l
      JOIN FETCH l.roadmap r
      JOIN FETCH r.goal g
      WHERE g.user.id = :userId
        AND (
          (t.status = com.syshtum.noexcuse.model.roadmap.TaskStatus.COMPLETED AND t.completedAt >= :startOfDay)
          OR (t.status IN (com.syshtum.noexcuse.model.roadmap.TaskStatus.TODO, com.syshtum.noexcuse.model.roadmap.TaskStatus.IN_PROGRESS))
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
  List<Task> findMyDayTasks(@Param("userId") Long userId, @Param("startOfDay") LocalDateTime startOfDay,
      Pageable pageable);

  @Query("""
      SELECT COALESCE(SUM(t.estimatedDurationMinutes), 0) FROM Task t
      JOIN t.learningUnit l
      JOIN l.roadmap r
      JOIN r.goal g
      WHERE g.id = :goalId
      AND t.status != com.syshtum.noexcuse.model.roadmap.TaskStatus.COMPLETED AND t.status != com.syshtum.noexcuse.model.roadmap.TaskStatus.SKIPPED AND t.status != com.syshtum.noexcuse.model.roadmap.TaskStatus.CANCELLED
      AND t.completedAt IS NULL
      """)
  Long getRemainingMinutesForGoal(@Param("goalId") Long goalId);

  @Modifying
  @Transactional
  @Query("""
      UPDATE Task t SET t.status = :status WHERE t.id IN :taskIds
      """)
  int bulkUpdateTaskStatus(@Param("taskIds") List<Long> taskIds, @Param("status") TaskStatus status);

  @Query("""
      Select t from Task t
      JOIN t.learningUnit l
      JOIN l.roadmap r
      JOIN r.goal g
      WHERE g.id = :goalId
      AND t.status = com.syshtum.noexcuse.model.roadmap.TaskStatus.TODO
      AND t.completedAt IS NULL
      ORDER BY
        CASE t.type
          WHEN com.syshtum.noexcuse.model.roadmap.TaskType.PRACTICE_SET THEN 1
          WHEN com.syshtum.noexcuse.model.roadmap.TaskType.READ THEN 2
          WHEN com.syshtum.noexcuse.model.roadmap.TaskType.WATCH THEN 3
          WHEN com.syshtum.noexcuse.model.roadmap.TaskType.SOLVE_PROBLEM THEN 4
          ELSE 5
        END,
        t.estimatedDurationMinutes DESC
      """)
  List<Task> findIncompleteTasksToTrim(@Param("goalId") Long goalId);

  @Query("SELECT DISTINCT t FROM Task t WHERE t.id IN :taskIds AND t.learningUnit.roadmap.goal.user.id = :userId")
  List<Task> findByIdInAndUserId(@Param("taskIds") List<Long> taskIds, @Param("userId") Long userId);

  @Query("SELECT DISTINCT t FROM Task t WHERE t.id IN :taskIds AND t.learningUnit.roadmap.goal.id = :goalId AND t.learningUnit.roadmap.goal.user.id = :userId AND t.status IN :statuses")
  List<Task> findByIdInAndUserIdAndStatusIn(@Param("taskIds") List<Long> taskIds, @Param("userId") Long userId, @Param("goalId") Long goalId, @Param("statuses") List<TaskStatus> statuses);


  @Query("""
      SELECT t FROM Task t
      JOIN t.learningUnit l
      JOIN l.roadmap r
      JOIN r.goal g
      WHERE g.id = :goalId AND g.user.id = :userId
      AND t.status = com.syshtum.noexcuse.model.roadmap.TaskStatus.SKIPPED
      ORDER BY l.orderIndex ASC, t.orderIndex ASC
      """)
  List<Task> findSkippedTasksByGoalId(@Param("goalId") Long goalId, @Param("userId") Long userId);

}
