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
import org.springframework.data.repository.query.Param;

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
}
