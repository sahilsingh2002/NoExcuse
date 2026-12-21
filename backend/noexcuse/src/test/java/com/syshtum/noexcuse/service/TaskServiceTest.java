package com.syshtum.noexcuse.service;

import com.syshtum.noexcuse.dto.goal.UpdateTaskStatusDTO;
import com.syshtum.noexcuse.events.TaskCompletedEvent;
import com.syshtum.noexcuse.exception.BadRequestException;
import com.syshtum.noexcuse.model.goal.Goal;
import com.syshtum.noexcuse.model.roadmap.LearningUnit;
import com.syshtum.noexcuse.model.roadmap.Roadmap;
import com.syshtum.noexcuse.model.roadmap.Task;
import com.syshtum.noexcuse.model.roadmap.TaskStatus;
import com.syshtum.noexcuse.model.roadmap.TaskType;
import com.syshtum.noexcuse.model.user.User;
import com.syshtum.noexcuse.model.user.UserRole;
import com.syshtum.noexcuse.repository.activity.ProgressLogRepository;
import com.syshtum.noexcuse.repository.roadmap.LearningUnitRepository;
import com.syshtum.noexcuse.repository.roadmap.TaskRepository;
import com.syshtum.noexcuse.repository.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Spy;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import org.springframework.data.domain.Pageable;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TaskServiceTest {

    @Mock
    private TaskRepository taskRepository;

    @Mock
    private LearningUnitRepository learningUnitRepository;

    @Mock
    private ApplicationEventPublisher eventPublisher;

    @Mock
    private ProgressLogRepository progressLogRepository;

    @Mock
    private UserRepository userRepository;

    @Spy
    private Clock clock = Clock.systemUTC();

    @InjectMocks
    private TaskService taskService;

    private User user;
    private Task task;

    @BeforeEach
    void setUp() {
        user = User.builder()
                .id(1L)
                .username("sahil")
                .name("Sahil")
                .email("sahil@example.com")
                .passwordHash("encoded")
                .role(UserRole.USER)
                .currentStreak(3)
                .lastActiveDate(LocalDate.now(clock))
                .build();

        Goal goal = Goal.builder().id(10L).title("DSA").user(user).build();
        Roadmap roadmap = Roadmap.builder().id(20L).goal(goal).build();
        LearningUnit unit = LearningUnit.builder().id(30L).title("Arrays").orderIndex(0).roadmap(roadmap).build();

        task = Task.builder()
                .id(100L)
                .title("Two Sum")
                .estimatedDurationMinutes(30)
                .orderIndex(0)
                .type(TaskType.SOLVE_PROBLEM)
                .status(TaskStatus.TODO)
                .learningUnit(unit)
                .build();
    }

    @Test
    void updateTaskStatus_completingPublishesEventOnceAndRepeatCompletedIsIdempotent() {
        when(taskRepository.findById(100L)).thenReturn(Optional.of(task));

        taskService.updateTaskStatus(100L, new UpdateTaskStatusDTO(TaskStatus.COMPLETED, 25, null), user);

        assertEquals(TaskStatus.COMPLETED, task.getStatus());
        assertNotNull(task.getCompletedAt());
        verify(eventPublisher, times(1)).publishEvent(any(TaskCompletedEvent.class));
        verify(userRepository, never()).findById(any());

        LocalDateTime originalCompletedAt = task.getCompletedAt();
        taskService.updateTaskStatus(100L, new UpdateTaskStatusDTO(TaskStatus.COMPLETED, 25, null), user);

        assertEquals(originalCompletedAt, task.getCompletedAt());
        verify(eventPublisher, times(1)).publishEvent(any(TaskCompletedEvent.class));
    }

    @Test
    void updateTaskStatus_uncompletingRecomputesConsecutiveStreak() {
        LocalDate today = LocalDate.now(clock);
        task.setStatus(TaskStatus.COMPLETED);
        task.setCompletedAt(LocalDateTime.now(clock));

        when(taskRepository.findById(100L)).thenReturn(Optional.of(task));
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(progressLogRepository.findDistinctActiveDaysByUserId(1L, "UTC"))
                .thenReturn(List.of(today.minusDays(1), today.minusDays(2), today.minusDays(4)));

        taskService.updateTaskStatus(100L, new UpdateTaskStatusDTO(TaskStatus.TODO, null, null), user);

        assertEquals(TaskStatus.TODO, task.getStatus());
        assertNull(task.getCompletedAt());
        assertEquals(today.minusDays(1), user.getLastActiveDate());
        assertEquals(2, user.getCurrentStreak());
        verify(progressLogRepository).deleteByTaskIdAndUserId(100L, 1L);
        verify(userRepository).save(user);
    }

    @Test
    void updateTaskStatus_uncompletingWithBrokenOrEmptyHistoryResetsStreakToZero() {
        LocalDate today = LocalDate.now(clock);
        task.setStatus(TaskStatus.COMPLETED);
        task.setCompletedAt(LocalDateTime.now(clock));

        when(taskRepository.findById(100L)).thenReturn(Optional.of(task));
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));

        // Only an older log 3 days ago remains -> broken streak (0)
        when(progressLogRepository.findDistinctActiveDaysByUserId(1L, "UTC"))
                .thenReturn(List.of(today.minusDays(3)));
        taskService.updateTaskStatus(100L, new UpdateTaskStatusDTO(TaskStatus.TODO, null, null), user);
        assertEquals(0, user.getCurrentStreak());
        assertEquals(today.minusDays(3), user.getLastActiveDate());

        // Reset back to COMPLETED and uncheck with zero remaining logs
        task.setStatus(TaskStatus.COMPLETED);
        when(progressLogRepository.findDistinctActiveDaysByUserId(1L, "UTC")).thenReturn(List.of());
        taskService.updateTaskStatus(100L, new UpdateTaskStatusDTO(TaskStatus.TODO, null, null), user);
        assertEquals(0, user.getCurrentStreak());
        assertNull(user.getLastActiveDate());
    }

    @Test
    void updateTaskStatus_rejectsUnownedTask() {
        User otherUser = User.builder().id(99L).username("other").build();
        when(taskRepository.findById(100L)).thenReturn(Optional.of(task));

        assertThrows(BadRequestException.class,
                () -> taskService.updateTaskStatus(100L, new UpdateTaskStatusDTO(TaskStatus.COMPLETED, null, null), otherUser));
    }

    private static final List<TaskStatus> OPEN = List.of(TaskStatus.TODO, TaskStatus.IN_PROGRESS);

    @Test
    void reviewTask_returnsExistingOpenReviewWithoutSaving() {
        Task existing = Task.builder().id(200L).title("Review: Arrays").type(TaskType.REVIEW)
                .status(TaskStatus.TODO).learningUnit(task.getLearningUnit()).build();
        when(learningUnitRepository.findById(30L)).thenReturn(Optional.of(task.getLearningUnit()));
        when(taskRepository.findFirstByLearningUnitIdAndTypeInAndStatusInOrderByOrderIndexAsc(30L, List.of(TaskType.REVIEW), OPEN))
                .thenReturn(existing);

        assertEquals(200L, taskService.reviewTask(30L, user).getId());
        verify(taskRepository, never()).saveAndFlush(any());
    }

    @Test
    void reviewTask_createsReviewTaskWhenNoneOpen() {
        LearningUnit unit = task.getLearningUnit();
        when(learningUnitRepository.findById(30L)).thenReturn(Optional.of(unit));
        when(taskRepository.findFirstByLearningUnitIdAndTypeInAndStatusInOrderByOrderIndexAsc(30L, List.of(TaskType.REVIEW), OPEN))
                .thenReturn(null);
        when(taskRepository.findByLearningUnitIdAndTypeInAndStatusOrderByCompletedAtAscIdAsc(30L, List.of(TaskType.SOLVE_PROBLEM, TaskType.PRACTICE_SET), TaskStatus.COMPLETED)).thenReturn(List.of());

        taskService.reviewTask(30L, user);

        org.mockito.ArgumentCaptor<Task> captor = org.mockito.ArgumentCaptor.forClass(Task.class);
        verify(taskRepository).saveAndFlush(captor.capture());
        Task saved = captor.getValue();
        assertEquals(TaskType.REVIEW, saved.getType());
        assertEquals(TaskStatus.TODO, saved.getStatus());
        assertEquals(30, saved.getEstimatedDurationMinutes());
        assertEquals("Review: Arrays", saved.getTitle());
        assertSame(unit, saved.getLearningUnit());
    }

    @Test
    void reviewTask_truncatesTitleTo100Chars() {
        LearningUnit unit = task.getLearningUnit();
        unit.setTitle("A".repeat(120));
        when(learningUnitRepository.findById(30L)).thenReturn(Optional.of(unit));
        when(taskRepository.findFirstByLearningUnitIdAndTypeInAndStatusInOrderByOrderIndexAsc(30L, List.of(TaskType.REVIEW), OPEN))
                .thenReturn(null);

        taskService.reviewTask(30L, user);

        org.mockito.ArgumentCaptor<Task> captor = org.mockito.ArgumentCaptor.forClass(Task.class);
        verify(taskRepository).saveAndFlush(captor.capture());
        assertEquals(100, captor.getValue().getTitle().length());
        assertTrue(captor.getValue().getTitle().startsWith("Review: "));
    }

    private final Task twoSum = Task.builder().id(301L).title("Two Sum").type(TaskType.SOLVE_PROBLEM)
            .status(TaskStatus.COMPLETED).estimatedDurationMinutes(45).build();
    private final Task threeSum = Task.builder().id(302L).title("3Sum").type(TaskType.SOLVE_PROBLEM)
            .status(TaskStatus.COMPLETED).estimatedDurationMinutes(25).build();

    private Task drillFor(long drillsDone, Task... sources) {
        when(learningUnitRepository.findById(30L)).thenReturn(Optional.of(task.getLearningUnit()));
        when(taskRepository.findFirstByLearningUnitIdAndTypeInAndStatusInOrderByOrderIndexAsc(30L, List.of(TaskType.REVIEW), OPEN))
                .thenReturn(null);
        when(taskRepository.findByLearningUnitIdAndTypeInAndStatusOrderByCompletedAtAscIdAsc(30L, List.of(TaskType.SOLVE_PROBLEM, TaskType.PRACTICE_SET), TaskStatus.COMPLETED))
                .thenReturn(List.of(sources));
        when(taskRepository.countByLearningUnitIdAndTypeAndStatus(30L, TaskType.REVIEW, TaskStatus.COMPLETED)).thenReturn(drillsDone);
        taskService.reviewTask(30L, user);
        org.mockito.ArgumentCaptor<Task> captor = org.mockito.ArgumentCaptor.forClass(Task.class);
        verify(taskRepository).saveAndFlush(captor.capture());
        return captor.getValue();
    }

    @Test
    void reviewTask_firstDrillUsesOldestProblem() {
        Task saved = drillFor(0, twoSum, threeSum);
        assertEquals("Re-solve: Two Sum", saved.getTitle());
        assertEquals(TaskType.REVIEW, saved.getType());
        assertEquals("Recall drill: solve without hints. Original: Two Sum", saved.getDescription());
    }

    @Test
    void reviewTask_rotatesToNextProblem() {
        Task saved = drillFor(1, twoSum, threeSum);
        assertEquals("Re-solve: 3Sum", saved.getTitle());
        assertEquals(25, saved.getEstimatedDurationMinutes());
    }

    @Test
    void reviewTask_rotationWrapsAround() {
        assertEquals("Re-solve: Two Sum", drillFor(2, twoSum, threeSum).getTitle());
    }

    @Test
    void reviewTask_capsDrillAt30Minutes() {
        assertEquals(30, drillFor(0, twoSum).getEstimatedDurationMinutes());
    }

    @Test
    void reviewTask_doesNotModifySourceTask() {
        Task saved = drillFor(0, twoSum);
        assertEquals(TaskStatus.COMPLETED, twoSum.getStatus());
        assertEquals("Two Sum", twoSum.getTitle());
        assertEquals(45, twoSum.getEstimatedDurationMinutes());
        verify(taskRepository, times(1)).saveAndFlush(any());
        assertNotSame(twoSum, saved);
    }

    @Test
    void reviewTask_rejectsUnownedUnit() {
        User other = User.builder().id(2L).username("other").build();
        Goal otherGoal = Goal.builder().id(11L).title("X").user(other).build();
        Roadmap otherRoadmap = Roadmap.builder().id(21L).goal(otherGoal).build();
        LearningUnit unit = LearningUnit.builder().id(30L).title("Arrays").orderIndex(0).roadmap(otherRoadmap).build();
        when(learningUnitRepository.findById(30L)).thenReturn(Optional.of(unit));

        assertThrows(BadRequestException.class, () -> taskService.reviewTask(30L, user));
        verify(taskRepository, never()).saveAndFlush(any());
    }

    @Test
    void updateTaskStatus_savesRecallResultWhenCompletingReview() {
        Task review = Task.builder().id(101L).title("Review").estimatedDurationMinutes(30).orderIndex(1)
                .type(TaskType.REVIEW).status(TaskStatus.TODO).learningUnit(task.getLearningUnit()).build();
        when(taskRepository.findById(101L)).thenReturn(Optional.of(review));
        taskService.updateTaskStatus(101L, new UpdateTaskStatusDTO(TaskStatus.COMPLETED, null, false), user);
        assertEquals(false, review.getRecallPassed());
    }

    @Test
    void updateTaskStatus_ignoresRecallResultWhenNotCompleting() {
        Task review = Task.builder().id(101L).title("Review").estimatedDurationMinutes(30).orderIndex(1)
                .type(TaskType.REVIEW).status(TaskStatus.TODO).learningUnit(task.getLearningUnit()).build();
        when(taskRepository.findById(101L)).thenReturn(Optional.of(review));
        taskService.updateTaskStatus(101L, new UpdateTaskStatusDTO(TaskStatus.IN_PROGRESS, null, true), user);
        assertNull(review.getRecallPassed());
    }

    @Test
    void updateTaskStatus_ignoresRecallResultForNonReviewTask() {
        when(taskRepository.findById(100L)).thenReturn(Optional.of(task));
        taskService.updateTaskStatus(100L, new UpdateTaskStatusDTO(TaskStatus.COMPLETED, null, true), user);
        assertNull(task.getRecallPassed());
    }

    private TaskService fixedTaskService() {
        Clock fixed = Clock.fixed(Instant.parse("2026-12-18T19:30:00Z"), ZoneOffset.UTC);
        return new TaskService(fixed, taskRepository, learningUnitRepository, eventPublisher, progressLogRepository, userRepository);
    }

    private User zoneUser(String tz, LocalDate lastActive) {
        return User.builder().id(1L).timeZone(tz).currentStreak(3).lastActiveDate(lastActive).build();
    }

    @Test
    void getStreak_usesUserZoneForToday() {
        TaskService s = fixedTaskService();
        assertEquals(3, s.getStreak(zoneUser("Asia/Kolkata", LocalDate.parse("2026-12-18"))).streakDays());
        assertEquals(3, s.getStreak(zoneUser("UTC", LocalDate.parse("2026-12-18"))).streakDays());
        assertEquals(0, s.getStreak(zoneUser("Asia/Kolkata", LocalDate.parse("2026-12-17"))).streakDays());
    }

    @Test
    void getAllTasks_usesUserMidnightInUtc() {
        Pageable pageable = Pageable.unpaged();
        when(taskRepository.findMyDayTasks(1L, LocalDateTime.parse("2026-12-18T18:30:00"), pageable)).thenReturn(List.of());
        fixedTaskService().getAllTasks(zoneUser("Asia/Kolkata", null), pageable);
        verify(taskRepository).findMyDayTasks(1L, LocalDateTime.parse("2026-12-18T18:30:00"), pageable);
    }
}
