package com.syshtum.noexcuse.service;

import java.util.List;
import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import org.springframework.stereotype.Service;

import com.syshtum.noexcuse.dto.activity.ActivityHistoryResponseDTO;
import com.syshtum.noexcuse.dto.activity.VelocityAggregateDTO;
import com.syshtum.noexcuse.model.user.User;
import java.time.LocalDateTime;
import lombok.RequiredArgsConstructor;
import com.syshtum.noexcuse.repository.activity.ProgressLogRepository;
import com.syshtum.noexcuse.repository.roadmap.TaskRepository;
import com.syshtum.noexcuse.dto.activity.UnitTaskStatsDTO;
import com.syshtum.noexcuse.dto.activity.UnitPracticeStatsDTO;
import com.syshtum.noexcuse.dto.activity.TopicMasteryResponseDTO;
import com.syshtum.noexcuse.model.activity.TopicHealth;
import java.util.ArrayList;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import com.syshtum.noexcuse.dto.activity.DailyActivityView;
import java.time.ZoneId;
@Service 
@RequiredArgsConstructor
public class ActivityService {
    private final Clock clock;
    private final ProgressLogRepository progressLogRepository;
    private final TaskRepository taskRepository;
    public List<ActivityHistoryResponseDTO> getHistory(Integer days, User user){
        ZoneId zone = user.zone();
        LocalDate today = LocalDate.now(clock.withZone(zone));
        LocalDateTime start = today.minusDays(days - 1)
                .atStartOfDay(zone)
                .withZoneSameInstant(ZoneOffset.UTC)
                .toLocalDateTime();
        LocalDateTime end = LocalDateTime.now(clock);       
        List<DailyActivityView> dailyActivity = progressLogRepository.findDailyActivityByUserId(user.getId(), start, end, user.getTimeZone());
        return dailyActivity.stream().map(dailyActivityView -> new ActivityHistoryResponseDTO(dailyActivityView.getDate(), dailyActivityView.getTasksCompleted(), dailyActivityView.getTotalMinutes())).collect(Collectors.toList());

    }
    public double getVelocityAggregate(User user){
        VelocityAggregateDTO velocityAggregate = progressLogRepository.findVelocityAggregateByUserId(user.getId());
        if (velocityAggregate == null
                || velocityAggregate.count() <= 3
                || velocityAggregate.estimatedDurationMinutes() <= 0) {
            return 1.0;
        }
        double velocity = (double) velocityAggregate.durationMinutes() / velocityAggregate.estimatedDurationMinutes();
        return Math.clamp(Math.round(velocity * 100.0) / 100.0, 0.75, 2.5);

    }   
    public List<TopicMasteryResponseDTO> getTopicMastery(Long goalId, User user){
        List<UnitTaskStatsDTO> unitTaskStats = taskRepository.findUnitTaskStatsByUserId(user.getId(), goalId);
        Map<Long, UnitPracticeStatsDTO> unitPracticeStats = progressLogRepository.findUnitPracticeStatsByUserId(user.getId(), goalId).stream().collect(Collectors.toMap(UnitPracticeStatsDTO::learningUnitId, Function.identity()));
        List<TopicMasteryResponseDTO> topicMasteryResponseDTOs = new ArrayList<>();
        for(UnitTaskStatsDTO unitTaskStat : unitTaskStats){
            int completionPercentage = unitTaskStat.totalActiveTasks() > 0 ? (int) ((double) unitTaskStat.completedTasks() / unitTaskStat.totalActiveTasks() * 100) : 0;
            UnitPracticeStatsDTO unitPracticeStat = unitPracticeStats.get(unitTaskStat.learningUnitId());
            Long totalFocusMinutes = unitPracticeStat == null ? 0L : unitPracticeStat.totalFocusMinutes();
            LocalDateTime lastPracticedAt = unitTaskStat.lastCompletedAt();
            Long daysSinceLastPracticed = lastPracticedAt == null ? null : ChronoUnit.DAYS.between(lastPracticedAt.atZone(ZoneOffset.UTC).withZoneSameInstant(user.zone()).toLocalDate(), LocalDate.now(clock.withZone(user.zone())));
            LocalDateTime lastFailedRecallAt = unitTaskStat.lastFailedRecallAt();
            LocalDateTime lastPassedRecallAt = unitTaskStat.lastPassedRecallAt();
            boolean weak = lastFailedRecallAt!= null && (lastPassedRecallAt == null || lastFailedRecallAt.isAfter(lastPassedRecallAt));
            topicMasteryResponseDTOs.add(new TopicMasteryResponseDTO(unitTaskStat.learningUnitId(), unitTaskStat.title(), unitTaskStat.goalId(), unitTaskStat.goalTitle(), unitTaskStat.completedTasks(), unitTaskStat.totalActiveTasks(), completionPercentage, totalFocusMinutes, lastPracticedAt, daysSinceLastPracticed, getTopicHealth(lastPracticedAt, completionPercentage, weak)));
        }
        return topicMasteryResponseDTOs;
    }
    private TopicHealth getTopicHealth(LocalDateTime lastPracticedAt, int completionPercentage, boolean weak){
        if(lastPracticedAt == null){
            return TopicHealth.NOT_STARTED;
        }
        else if(weak){
            return TopicHealth.WEAK;
        }
        else if(lastPracticedAt.isBefore(LocalDateTime.now(clock).minusDays(7))){
            return TopicHealth.STALE;
        }
        else if(completionPercentage >=100){
            return TopicHealth.STRONG;
        }
        else{
            return TopicHealth.ACTIVE;
        }
    }
}
