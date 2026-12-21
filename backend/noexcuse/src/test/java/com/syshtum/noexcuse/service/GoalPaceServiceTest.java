package com.syshtum.noexcuse.service;

import com.syshtum.noexcuse.dto.goal_pace.GoalPaceResponseDTO;
import com.syshtum.noexcuse.dto.goal_pace.RebalanceGoalRequestDTO;
import com.syshtum.noexcuse.dto.goal_pace.SimulatePaceRequestDTO;
import com.syshtum.noexcuse.exception.BadRequestException;
import com.syshtum.noexcuse.model.goal.Goal;
import com.syshtum.noexcuse.model.goal.GoalDifficulty;
import com.syshtum.noexcuse.model.goal.GoalDomain;
import com.syshtum.noexcuse.model.roadmap.LearningUnit;
import com.syshtum.noexcuse.model.roadmap.Roadmap;
import com.syshtum.noexcuse.model.roadmap.Task;
import com.syshtum.noexcuse.model.roadmap.TaskStatus;
import com.syshtum.noexcuse.model.roadmap.TaskType;
import com.syshtum.noexcuse.model.user.User;
import com.syshtum.noexcuse.model.user.UserRole;
import com.syshtum.noexcuse.repository.activity.ProgressLogRepository;
import com.syshtum.noexcuse.repository.goal.GoalRepository;
import com.syshtum.noexcuse.repository.roadmap.TaskRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Spy;
import java.time.Clock;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class GoalPaceServiceTest {

    @Mock
    private TaskRepository taskRepository;

    @Mock
    private GoalRepository goalRepository;

    @Mock
    private ProgressLogRepository progressLogRepository;

    @Mock
    private ActivityService activityService;

    @Spy
    private Clock clock = Clock.systemUTC();

    @Mock
    private org.springframework.context.ApplicationEventPublisher eventPublisher;

    @InjectMocks
    private GoalPaceService goalPaceService;

    private User user;
    private Goal goal;
    private LearningUnit unit;

    @BeforeEach
    void setUp() {
        user = User.builder()
                .id(1L)
                .username("sahil")
                .name("Sahil")
                .email("sahil@example.com")
                .passwordHash("encoded")
                .role(UserRole.USER)
                .build();

        goal = Goal.builder()
                .id(10L)
                .title("Crack FAANG")
                .description("Prep roadmap")
                .targetDate(LocalDate.now(clock).plusDays(5))
                .hoursPerDay(2)
                .difficultyLevel(GoalDifficulty.HARD)
                .domain(GoalDomain.INTERVIEW_PREP)
                .user(user)
                .createdAt(LocalDateTime.now(clock).minusDays(4))
                .build();

        Roadmap roadmap = Roadmap.builder().id(20L).goal(goal).build();
        unit = LearningUnit.builder().id(30L).title("Arrays").orderIndex(0).roadmap(roadmap).build();

        lenient().when(activityService.getVelocityAggregate(any(User.class))).thenReturn(1.0);
    }

    private Task buildTask(Long id, int minutes, TaskType type, TaskStatus status) {
        return Task.builder()
                .id(id)
                .title("Task " + id)
                .estimatedDurationMinutes(minutes)
                .orderIndex(0)
                .type(type)
                .status(status)
                .learningUnit(unit)
                .build();
    }

    @Test
    void getGoalPace_onTrack_returnsNullOptionsAndPopulatesSkippedTasks() {
        Task skipped = buildTask(101L, 60, TaskType.PRACTICE_SET, TaskStatus.SKIPPED);
        when(goalRepository.findByIdAndUserId(10L, 1L)).thenReturn(Optional.of(goal));
        when(taskRepository.getRemainingMinutesForGoal(10L)).thenReturn(480L); // 8h vs 5*2=10h capacity
        when(progressLogRepository.countDistinctActiveDaysByGoalIdAndUserId(10L, 1L, "UTC")).thenReturn(2L);
        when(taskRepository.findSkippedTasksByGoalId(10L, 1L)).thenReturn(List.of(skipped));

        GoalPaceResponseDTO res = goalPaceService.getGoalPace(10L, user);

        assertEquals(GoalPaceResponseDTO.GoalPaceStatus.ON_TRACK, res.status());
        assertNull(res.options());
        assertEquals(2L, res.pastSkippedDays());
        assertEquals(1, res.skippedTasks().size());
        assertEquals(101L, res.skippedTasks().get(0).getId());
    }

    @Test
    void getGoalPace_behindAndDeadlineAtRisk_suggestsPrunableTasks() {
        Task drill = buildTask(201L, 120, TaskType.PRACTICE_SET, TaskStatus.TODO);
        Task problem = buildTask(202L, 180, TaskType.SOLVE_PROBLEM, TaskStatus.TODO);

        when(goalRepository.findByIdAndUserId(10L, 1L)).thenReturn(Optional.of(goal));
        when(progressLogRepository.countDistinctActiveDaysByGoalIdAndUserId(10L, 1L, "UTC")).thenReturn(1L);
        when(taskRepository.findSkippedTasksByGoalId(10L, 1L)).thenReturn(List.of());
        when(taskRepository.findIncompleteTasksToTrim(10L)).thenReturn(List.of(drill, problem));

        // 13h remaining vs 10h capacity -> 3h behind = 1.5 extra days -> BEHIND
        when(taskRepository.getRemainingMinutesForGoal(10L)).thenReturn(780L);
        GoalPaceResponseDTO behind = goalPaceService.getGoalPace(10L, user);
        assertEquals(GoalPaceResponseDTO.GoalPaceStatus.BEHIND, behind.status());
        assertNotNull(behind.options());
        assertEquals(2, behind.options().prunableTaskCount());

        // 20h remaining vs 10h capacity -> 10h behind = 5 extra days -> DEADLINE_AT_RISK
        when(taskRepository.getRemainingMinutesForGoal(10L)).thenReturn(1200L);
        GoalPaceResponseDTO atRisk = goalPaceService.getGoalPace(10L, user);
        assertEquals(GoalPaceResponseDTO.GoalPaceStatus.DEADLINE_AT_RISK, atRisk.status());
    }

    @Test
    void getGoalPace_throwsWhenGoalNotOwned() {
        when(goalRepository.findByIdAndUserId(99L, 1L)).thenReturn(Optional.empty());
        assertThrows(BadRequestException.class, () -> goalPaceService.getGoalPace(99L, user));
    }

    @Test
    void simulatePace_accountsForBothSkippedAndRestoredTasks() {
        Task toSkip = buildTask(301L, 120, TaskType.PRACTICE_SET, TaskStatus.TODO);
        Task toRestore = buildTask(302L, 60, TaskType.READ, TaskStatus.SKIPPED);

        when(goalRepository.findByIdAndUserId(10L, 1L)).thenReturn(Optional.of(goal));
        when(taskRepository.getRemainingMinutesForGoal(10L)).thenReturn(720L); // 12h current
        when(taskRepository.findByIdInAndUserIdAndStatusIn(List.of(301L), 1L, 10L, List.of(TaskStatus.TODO, TaskStatus.IN_PROGRESS)))
                .thenReturn(List.of(toSkip));
        when(taskRepository.findByIdInAndUserIdAndStatusIn(List.of(302L), 1L, 10L, List.of(TaskStatus.SKIPPED)))
                .thenReturn(List.of(toRestore));

        // 12h + 1h restored - 2h skipped = 11h; 5 days * 3h/day = 15h capacity -> ON_TRACK
        SimulatePaceRequestDTO req = new SimulatePaceRequestDTO(3.0, null, List.of(301L), List.of(302L));
        GoalPaceResponseDTO res = goalPaceService.simulatePace(10L, req, user);

        assertEquals(11.0, res.remainingWorkHours());
        assertEquals(GoalPaceResponseDTO.GoalPaceStatus.ON_TRACK, res.status());
    }

    @Test
    void applyRebalance_updatesGoalSkipsAndRestoresTasks() {
        Task toSkip = buildTask(401L, 60, TaskType.PRACTICE_SET, TaskStatus.TODO);
        Task toRestore = buildTask(402L, 60, TaskType.READ, TaskStatus.SKIPPED);
        LocalDate newTarget = LocalDate.now(clock).plusDays(10);

        when(goalRepository.findByIdAndUserId(10L, 1L)).thenReturn(Optional.of(goal));
        when(taskRepository.findByIdInAndUserIdAndStatusIn(List.of(401L), 1L, 10L, List.of(TaskStatus.TODO, TaskStatus.IN_PROGRESS)))
                .thenReturn(List.of(toSkip));
        when(taskRepository.findByIdInAndUserIdAndStatusIn(List.of(402L), 1L, 10L, List.of(TaskStatus.SKIPPED)))
                .thenReturn(List.of(toRestore));
        when(taskRepository.getRemainingMinutesForGoal(10L)).thenReturn(600L);
        when(progressLogRepository.countDistinctActiveDaysByGoalIdAndUserId(10L, 1L, "UTC")).thenReturn(1L);
        when(taskRepository.findSkippedTasksByGoalId(10L, 1L)).thenReturn(List.of(toSkip));

        RebalanceGoalRequestDTO req = new RebalanceGoalRequestDTO(3.0, newTarget, List.of(401L, 401L), List.of(402L));
        GoalPaceResponseDTO res = goalPaceService.applyRebalance(10L, req, user);

        assertEquals(3, goal.getHoursPerDay());
        assertEquals(newTarget, goal.getTargetDate());
        assertEquals(TaskStatus.SKIPPED, toSkip.getStatus());
        assertEquals(TaskStatus.TODO, toRestore.getStatus());
        verify(goalRepository).save(goal);
        verify(eventPublisher).publishEvent(new com.syshtum.noexcuse.events.TaskChangedEvent(1L));
        verify(taskRepository, times(2)).saveAll(any());
        assertEquals(GoalPaceResponseDTO.GoalPaceStatus.ON_TRACK, res.status());
    }

    @Test
    void applyRebalance_rejectsInvalidDateOrUnownedTasks() {
        when(goalRepository.findByIdAndUserId(10L, 1L)).thenReturn(Optional.of(goal));

        RebalanceGoalRequestDTO todayReq = new RebalanceGoalRequestDTO(2.0, LocalDate.now(clock), null, null);
        assertThrows(BadRequestException.class, () -> goalPaceService.applyRebalance(10L, todayReq, user));

        when(taskRepository.findByIdInAndUserIdAndStatusIn(List.of(999L), 1L, 10L, List.of(TaskStatus.TODO, TaskStatus.IN_PROGRESS)))
                .thenReturn(List.of());
        RebalanceGoalRequestDTO unownedSkip = new RebalanceGoalRequestDTO(null, null, List.of(999L), null);
        assertThrows(BadRequestException.class, () -> goalPaceService.applyRebalance(10L, unownedSkip, user));
    }

    @Test
    void getGoalPace_andSimulatePace_scaleRemainingWorkByPaceMultiplier() {
        Task drill = buildTask(501L, 120, TaskType.PRACTICE_SET, TaskStatus.TODO);
        when(goalRepository.findByIdAndUserId(10L, 1L)).thenReturn(Optional.of(goal));
        when(activityService.getVelocityAggregate(user)).thenReturn(1.5);
        when(taskRepository.getRemainingMinutesForGoal(10L)).thenReturn(480L); // 8h baseline * 1.5 = 12h calibrated vs 10h capacity
        when(progressLogRepository.countDistinctActiveDaysByGoalIdAndUserId(10L, 1L, "UTC")).thenReturn(1L);
        when(taskRepository.findIncompleteTasksToTrim(10L)).thenReturn(List.of(drill));
        when(taskRepository.findSkippedTasksByGoalId(10L, 1L)).thenReturn(List.of());

        GoalPaceResponseDTO pace = goalPaceService.getGoalPace(10L, user);

        assertEquals(1.5, pace.paceMultiplier());
        assertEquals(12.0, pace.remainingWorkHours());
        assertEquals(GoalPaceResponseDTO.GoalPaceStatus.BEHIND, pace.status());
        assertNotNull(pace.options());
        assertEquals(1, pace.options().prunableTaskCount());
        assertEquals(3.0, pace.options().prunableDrillHours()); // 120m * 1.5 = 3h

        when(taskRepository.findByIdInAndUserIdAndStatusIn(List.of(501L), 1L, 10L, List.of(TaskStatus.TODO, TaskStatus.IN_PROGRESS)))
                .thenReturn(List.of(drill));
        GoalPaceResponseDTO simulated = goalPaceService.simulatePace(
                10L,
                new SimulatePaceRequestDTO(2.0, null, List.of(501L), null),
                user
        );

        assertEquals(1.5, simulated.paceMultiplier());
        assertEquals(9.0, simulated.remainingWorkHours()); // (8h - 2h) * 1.5 = 9h
        assertEquals(GoalPaceResponseDTO.GoalPaceStatus.ON_TRACK, simulated.status());
    }
}
