package com.syshtum.noexcuse.repository.activity;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;
import com.syshtum.noexcuse.model.activity.ProgressLog;
import java.time.LocalDateTime;
import java.time.LocalDate;
import java.util.List;
import com.syshtum.noexcuse.dto.activity.VelocityAggregateDTO;
import org.springframework.data.repository.query.Param;
import com.syshtum.noexcuse.dto.activity.UnitPracticeStatsDTO;
import com.syshtum.noexcuse.dto.activity.DailyActivityView;
public interface ProgressLogRepository extends JpaRepository<ProgressLog, Long> {

    @Modifying
    @Transactional
    @Query("DELETE FROM ProgressLog pl WHERE pl.taskId = :taskId AND pl.user.id = :userId")
    void deleteByTaskIdAndUserId(Long taskId, Long userId);

   @Query("""
                   SELECT new com.syshtum.noexcuse.dto.activity.VelocityAggregateDTO(COALESCE(SUM(COALESCE(pl.estimatedDurationMinutes, 0)), 0), COALESCE(SUM(COALESCE(pl.durationMinutes, 0)), 0), COUNT(pl.id))
                   FROM ProgressLog pl
                   WHERE pl.user.id = :userId and pl.completedAt IS NOT NULL and pl.durationMinutes IS NOT NULL AND pl.estimatedDurationMinutes > 0
                   """)
    VelocityAggregateDTO findVelocityAggregateByUserId(@Param("userId") Long userId);

    @Query(value = """
            SELECT COUNT(DISTINCT CAST(pl.completed_at AT TIME ZONE 'UTC' AT TIME ZONE :timezone AS date))
            FROM progress_logs pl
            WHERE pl.user_id = :userId AND pl.goal_id = :goalId
            """, nativeQuery = true)
    long countDistinctActiveDaysByGoalIdAndUserId(@Param("goalId") Long goalId, @Param("userId") Long userId, @Param("timezone") String timezone);

    @Query(value = """
            SELECT DISTINCT CAST(pl.completed_at AT TIME ZONE 'UTC' AT TIME ZONE :timezone AS date) AS "date"
            FROM progress_logs pl
            WHERE pl.user_id = :userId
            ORDER BY CAST(pl.completed_at AT TIME ZONE 'UTC' AT TIME ZONE :timezone AS date) DESC
            """, nativeQuery = true)
    List<LocalDate> findDistinctActiveDaysByUserId(@Param("userId") Long userId, @Param("timezone") String timezone);


    @Query(value = """
            SELECT CAST(pl.completed_at AT TIME ZONE 'UTC' AT TIME ZONE :timezone AS date) AS "date",
            COUNT(pl.id) AS "tasksCompleted",
            COALESCE(SUM(pl.duration_minutes), 0) AS "totalMinutes"
            FROM progress_logs pl
            WHERE pl.user_id = :userId AND pl.completed_at BETWEEN :start AND :end
            GROUP BY 1
            ORDER BY 1 DESC
            """, nativeQuery = true)
    List<DailyActivityView> findDailyActivityByUserId(@Param("userId") Long userId, @Param("start") LocalDateTime start, @Param("end") LocalDateTime end, @Param("timezone") String timezone);

    @Query("""
                    SELECT new com.syshtum.noexcuse.dto.activity.UnitPracticeStatsDTO(pl.learningUnitId, COALESCE(SUM(pl.durationMinutes), 0L))
                    FROM ProgressLog pl
                    WHERE pl.user.id = :userId AND(:goalId IS NULL or pl.goalId = :goalId) AND pl.learningUnitId IS NOT NULL
                    GROUP BY pl.learningUnitId
                    """)
    List<UnitPracticeStatsDTO> findUnitPracticeStatsByUserId(@Param("userId") Long userId, @Param("goalId") Long goalId);
    
}
