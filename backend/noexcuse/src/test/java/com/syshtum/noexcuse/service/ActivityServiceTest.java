package com.syshtum.noexcuse.service;

import com.syshtum.noexcuse.dto.activity.TopicMasteryResponseDTO;
import com.syshtum.noexcuse.dto.activity.UnitPracticeStatsDTO;
import com.syshtum.noexcuse.dto.activity.UnitTaskStatsDTO;
import com.syshtum.noexcuse.dto.activity.VelocityAggregateDTO;
import com.syshtum.noexcuse.model.activity.TopicHealth;
import com.syshtum.noexcuse.model.user.User;
import com.syshtum.noexcuse.model.user.UserRole;
import com.syshtum.noexcuse.repository.activity.ProgressLogRepository;
import com.syshtum.noexcuse.repository.roadmap.TaskRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import com.syshtum.noexcuse.dto.activity.TopicStatsSnapshot;
import tools.jackson.databind.json.JsonMapper;
import java.time.Duration;
import org.mockito.Spy;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import com.syshtum.noexcuse.dto.activity.ActivityHistoryResponseDTO;
import com.syshtum.noexcuse.dto.activity.DailyActivityView;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ActivityServiceTest {

    @Mock
    private ProgressLogRepository progressLogRepository;

    @Mock
    private TaskRepository taskRepository;

    @Spy
    private Clock clock = Clock.systemUTC();

    @Mock
    private RedisStore redisStore;

    private final JsonMapper mapper = JsonMapper.builder().build();

    private ActivityService activityService;

    private User user;

    @BeforeEach
    void setUp() {
        activityService = new ActivityService(clock, progressLogRepository, taskRepository, redisStore, mapper);
        user = User.builder()
                .id(1L)
                .username("sahil")
                .name("Sahil")
                .email("sahil@example.com")
                .passwordHash("hash")
                .role(UserRole.USER)
                .build();
    }

    @Test
    void getVelocityAggregate_returnsBaselineWhenInsufficientSamplesOrZeroEstimate() {
        when(progressLogRepository.findVelocityAggregateByUserId(1L))
                .thenReturn(new VelocityAggregateDTO(90L, 180L, 3L));
        assertEquals(1.0, activityService.getVelocityAggregate(user));

        when(progressLogRepository.findVelocityAggregateByUserId(1L))
                .thenReturn(new VelocityAggregateDTO(0L, 180L, 5L));
        assertEquals(1.0, activityService.getVelocityAggregate(user));
    }

    @Test
    void getVelocityAggregate_computesRoundedRatioAndClampsBounds() {
        when(progressLogRepository.findVelocityAggregateByUserId(1L))
                .thenReturn(new VelocityAggregateDTO(270L, 400L, 5L));
        assertEquals(1.48, activityService.getVelocityAggregate(user));

        when(progressLogRepository.findVelocityAggregateByUserId(1L))
                .thenReturn(new VelocityAggregateDTO(200L, 80L, 5L));
        assertEquals(0.75, activityService.getVelocityAggregate(user));

        when(progressLogRepository.findVelocityAggregateByUserId(1L))
                .thenReturn(new VelocityAggregateDTO(100L, 400L, 5L));
        assertEquals(2.5, activityService.getVelocityAggregate(user));
    }

    @Test
    void getTopicMastery_mapsHealthForEachUnitState() {
        LocalDateTime now = LocalDateTime.now(clock);
        when(taskRepository.findUnitTaskStatsByUserId(1L, null)).thenReturn(List.of(
                new UnitTaskStatsDTO(1L, "Graphs", 7L, "Goal", 0L, 4L, null, null, null),
                new UnitTaskStatsDTO(2L, "Trees", 7L, "Goal", 1L, 4L, now.minusDays(10), null, null),
                new UnitTaskStatsDTO(3L, "Arrays", 7L, "Goal", 4L, 4L, now, null, null),
                new UnitTaskStatsDTO(4L, "DP", 7L, "Goal", 1L, 3L, now.minusDays(2), null, null),
                new UnitTaskStatsDTO(5L, "Empty", 7L, "Goal", 0L, 0L, null, null, null)));
        when(progressLogRepository.findUnitPracticeStatsByUserId(1L, null)).thenReturn(List.of(
                new UnitPracticeStatsDTO(2L, 30L),
                new UnitPracticeStatsDTO(3L, 60L),
                new UnitPracticeStatsDTO(4L, 20L)));

        List<TopicMasteryResponseDTO> result = activityService.getTopicMastery(null, user);

        assertEquals(5, result.size());
        assertEquals(List.of(1L, 2L, 3L, 4L, 5L), result.stream().map(TopicMasteryResponseDTO::learningUnitId).toList());
        assertEquals(TopicHealth.NOT_STARTED, result.get(0).health());
        assertEquals(0L, result.get(0).totalFocusMinutes());
        assertNull(result.get(0).lastPracticedAt());
        assertNull(result.get(0).daysSinceLastPracticed());
        assertEquals(0, result.get(0).completionPercentage());
        assertEquals(TopicHealth.STALE, result.get(1).health());
        assertEquals(10L, result.get(1).daysSinceLastPracticed());
        assertEquals(TopicHealth.STRONG, result.get(2).health());
        assertEquals(100, result.get(2).completionPercentage());
        assertEquals(TopicHealth.ACTIVE, result.get(3).health());
        assertEquals(33, result.get(3).completionPercentage());
        assertEquals(0, result.get(4).completionPercentage());
    }

    @Test
    void getTopicMastery_usesTaskCompletionWhenNoProgressLogs() {
        LocalDateTime completed = LocalDateTime.now(clock).minusDays(1);
        when(taskRepository.findUnitTaskStatsByUserId(1L, null)).thenReturn(List.of(
                new UnitTaskStatsDTO(1L, "Graphs", 7L, "Goal", 4L, 4L, completed, null, null)));
        when(progressLogRepository.findUnitPracticeStatsByUserId(1L, null)).thenReturn(List.of());

        TopicMasteryResponseDTO result = activityService.getTopicMastery(null, user).get(0);

        assertEquals(TopicHealth.STRONG, result.health());
        assertEquals(0L, result.totalFocusMinutes());
        assertEquals(1L, result.daysSinceLastPracticed());
        assertEquals(completed, result.lastPracticedAt());
    }

    private TopicMasteryResponseDTO masteryFor(long done, LocalDateTime completed, LocalDateTime failed, LocalDateTime passed) {
        when(taskRepository.findUnitTaskStatsByUserId(1L, null)).thenReturn(List.of(
                new UnitTaskStatsDTO(1L, "Graphs", 7L, "Goal", done, 1L, completed, failed, passed)));
        when(progressLogRepository.findUnitPracticeStatsByUserId(1L, null)).thenReturn(List.of());
        return activityService.getTopicMastery(null, user).get(0);
    }

    @Test
    void getTopicMastery_weakWhenLatestRecallFailed() {
        LocalDateTime now = LocalDateTime.now(clock);
        assertEquals(TopicHealth.WEAK, masteryFor(1L, now.minusDays(1), now.minusDays(1), now.minusDays(5)).health());
    }

    @Test
    void getTopicMastery_recoversWhenPassedAfterFail() {
        LocalDateTime now = LocalDateTime.now(clock);
        assertEquals(TopicHealth.STRONG, masteryFor(1L, now.minusDays(1), now.minusDays(5), now.minusDays(1)).health());
    }

    @Test
    void getTopicMastery_weakBeatsStale() {
        LocalDateTime now = LocalDateTime.now(clock);
        assertEquals(TopicHealth.WEAK, masteryFor(0L, now.minusDays(10), now.minusDays(10), null).health());
    }

    @Test
    void getTopicMastery_cacheHit_skipsDb() {
        String json = mapper.writeValueAsString(new TopicStatsSnapshot(
                List.of(new UnitTaskStatsDTO(1L, "Graphs", 7L, "Goal", 1L, 4L, null, null, null)), List.of()));
        when(redisStore.safeGet("topic_mastery:1")).thenReturn(json);

        assertEquals(1, activityService.getTopicMastery(null, user).size());
        verifyNoInteractions(taskRepository, progressLogRepository);
        verify(redisStore, never()).safeSet(any(), any(), any());
    }

    @Test
    void getTopicMastery_cacheMiss_loadsAndStores() {
        when(redisStore.safeGet("topic_mastery:1")).thenReturn(null);
        when(taskRepository.findUnitTaskStatsByUserId(1L, null)).thenReturn(List.of(
                new UnitTaskStatsDTO(1L, "Graphs", 7L, "Goal", 1L, 4L, null, null, null)));
        when(progressLogRepository.findUnitPracticeStatsByUserId(1L, null)).thenReturn(List.of());

        assertEquals(1, activityService.getTopicMastery(null, user).size());
        verify(redisStore).safeSet(eq("topic_mastery:1"), anyString(), eq(Duration.ofMinutes(15)));
    }

    @Test
    void getTopicMastery_badJson_reloadsFromDb() {
        when(redisStore.safeGet("topic_mastery:1")).thenReturn("not-json");
        when(taskRepository.findUnitTaskStatsByUserId(1L, null)).thenReturn(List.of(
                new UnitTaskStatsDTO(1L, "Graphs", 7L, "Goal", 1L, 4L, null, null, null)));
        when(progressLogRepository.findUnitPracticeStatsByUserId(1L, null)).thenReturn(List.of());

        assertEquals(1, activityService.getTopicMastery(null, user).size());
        verify(taskRepository).findUnitTaskStatsByUserId(1L, null);
    }

    @Test
    void getTopicMastery_filtersByGoalIdAbove127() {
        when(taskRepository.findUnitTaskStatsByUserId(1L, null)).thenReturn(List.of(
                new UnitTaskStatsDTO(1L, "Graphs", Long.valueOf("200"), "G1", 1L, 4L, null, null, null),
                new UnitTaskStatsDTO(2L, "Trees", Long.valueOf("300"), "G2", 1L, 4L, null, null, null)));
        when(progressLogRepository.findUnitPracticeStatsByUserId(1L, null)).thenReturn(List.of());
        Long goal = 200L;

        List<TopicMasteryResponseDTO> result = activityService.getTopicMastery(goal, user);

        assertEquals(1, result.size());
        assertEquals(1L, result.get(0).learningUnitId());
    }

    @Test
    void getHistory_usesUserZoneWindowAndMapsViews() {
        Clock fixed = Clock.fixed(Instant.parse("2026-12-18T19:30:00Z"), ZoneOffset.UTC);
        ActivityService s = new ActivityService(fixed, progressLogRepository, taskRepository, redisStore, mapper);
        User kolkata = User.builder().id(1L).timeZone("Asia/Kolkata").build();
        DailyActivityView view = new DailyActivityView() {
            public LocalDate getDate() { return LocalDate.parse("2026-12-18"); }
            public Long getTasksCompleted() { return 2L; }
            public Long getTotalMinutes() { return 50L; }
        };
        when(progressLogRepository.findDailyActivityByUserId(1L, LocalDateTime.parse("2026-12-12T18:30:00"),
                LocalDateTime.parse("2026-12-18T19:30:00"), "Asia/Kolkata")).thenReturn(List.of(view));

        List<ActivityHistoryResponseDTO> result = s.getHistory(7, kolkata);

        assertEquals(List.of(new ActivityHistoryResponseDTO(LocalDate.parse("2026-12-18"), 2L, 50L)), result);
    }
}
