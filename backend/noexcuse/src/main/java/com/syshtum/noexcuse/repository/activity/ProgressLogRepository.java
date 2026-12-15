package com.syshtum.noexcuse.repository.activity;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;
import com.syshtum.noexcuse.model.activity.ProgressLog;
import java.time.LocalDateTime;
import java.time.LocalDate;
import java.util.List;
import com.syshtum.noexcuse.dto.activity.ActivityHistoryResponseDTO;
import com.syshtum.noexcuse.dto.activity.VelocityAggregateDTO;
import org.springframework.data.repository.query.Param;
import com.syshtum.noexcuse.dto.activity.UnitPracticeStatsDTO;

public interface ProgressLogRepository extends JpaRepository<ProgressLog, Long> {

    @Query("""
            Select new com.syshtum.noexcuse.dto.activity.ActivityHistoryResponseDTO(CAST(pl.completedAt AS LocalDate), count(pl.id), COALESCE(sum(pl.durationMinutes), 0))
            FROM ProgressLog pl
            where pl.user.id = :userId and pl.completedAt between :start and :end
            group by CAST(pl.completedAt AS LocalDate)
            order by CAST(pl.completedAt AS LocalDate) desc
            """)
    List<ActivityHistoryResponseDTO> findActivityHistory(Long userId, LocalDateTime start, LocalDateTime end);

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

    @Query("""
            SELECT COUNT(DISTINCT CAST(pl.completedAt AS LocalDate))
            FROM ProgressLog pl
            WHERE pl.user.id = :userId AND pl.goalId = :goalId
            """)
    long countDistinctActiveDaysByGoalIdAndUserId(@Param("goalId") Long goalId, @Param("userId") Long userId);

    @Query("""
            SELECT DISTINCT CAST(pl.completedAt AS LocalDate)
            FROM ProgressLog pl
            WHERE pl.user.id = :userId
            ORDER BY CAST(pl.completedAt AS LocalDate) DESC
            """)
    List<LocalDate> findDistinctActiveDaysByUserId(@Param("userId") Long userId);


    @Query("""
                    SELECT new com.syshtum.noexcuse.dto.activity.UnitPracticeStatsDTO(pl.learningUnitId, COALESCE(SUM(pl.durationMinutes), 0L))
                    FROM ProgressLog pl
                    WHERE pl.user.id = :userId AND(:goalId IS NULL or pl.goalId = :goalId) AND pl.learningUnitId IS NOT NULL
                    GROUP BY pl.learningUnitId
                    """)
    List<UnitPracticeStatsDTO> findUnitPracticeStatsByUserId(@Param("userId") Long userId, @Param("goalId") Long goalId);
    
}
