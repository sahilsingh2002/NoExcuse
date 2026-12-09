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
                .lastActiveDate(LocalDate.now())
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

        taskService.updateTaskStatus(100L, new UpdateTaskStatusDTO(TaskStatus.COMPLETED, 25), user);

        assertEquals(TaskStatus.COMPLETED, task.getStatus());
        assertNotNull(task.getCompletedAt());
        verify(eventPublisher, times(1)).publishEvent(any(TaskCompletedEvent.class));
        verify(userRepository, never()).findById(any());

        LocalDateTime originalCompletedAt = task.getCompletedAt();
        taskService.updateTaskStatus(100L, new UpdateTaskStatusDTO(TaskStatus.COMPLETED, 25), user);

        assertEquals(originalCompletedAt, task.getCompletedAt());
        verify(eventPublisher, times(1)).publishEvent(any(TaskCompletedEvent.class));
    }

    @Test
    void updateTaskStatus_uncompletingRecomputesConsecutiveStreak() {
        LocalDate today = LocalDate.now();
        task.setStatus(TaskStatus.COMPLETED);
        task.setCompletedAt(LocalDateTime.now());

        when(taskRepository.findById(100L)).thenReturn(Optional.of(task));
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(progressLogRepository.findDistinctActiveDaysByUserId(1L))
                .thenReturn(List.of(today.minusDays(1), today.minusDays(2), today.minusDays(4)));

        taskService.updateTaskStatus(100L, new UpdateTaskStatusDTO(TaskStatus.TODO, null), user);

        assertEquals(TaskStatus.TODO, task.getStatus());
        assertNull(task.getCompletedAt());
        assertEquals(today.minusDays(1), user.getLastActiveDate());
        assertEquals(2, user.getCurrentStreak());
        verify(progressLogRepository).deleteByTaskIdAndUserId(100L, 1L);
        verify(userRepository).save(user);
    }

    @Test
    void updateTaskStatus_uncompletingWithBrokenOrEmptyHistoryResetsStreakToZero() {
        LocalDate today = LocalDate.now();
        task.setStatus(TaskStatus.COMPLETED);
        task.setCompletedAt(LocalDateTime.now());

        when(taskRepository.findById(100L)).thenReturn(Optional.of(task));
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));

        // Only an older log 3 days ago remains -> broken streak (0)
        when(progressLogRepository.findDistinctActiveDaysByUserId(1L))
                .thenReturn(List.of(today.minusDays(3)));
        taskService.updateTaskStatus(100L, new UpdateTaskStatusDTO(TaskStatus.TODO, null), user);
        assertEquals(0, user.getCurrentStreak());
        assertEquals(today.minusDays(3), user.getLastActiveDate());

        // Reset back to COMPLETED and uncheck with zero remaining logs
        task.setStatus(TaskStatus.COMPLETED);
        when(progressLogRepository.findDistinctActiveDaysByUserId(1L)).thenReturn(List.of());
        taskService.updateTaskStatus(100L, new UpdateTaskStatusDTO(TaskStatus.TODO, null), user);
        assertEquals(0, user.getCurrentStreak());
        assertNull(user.getLastActiveDate());
    }

    @Test
    void updateTaskStatus_rejectsUnownedTask() {
        User otherUser = User.builder().id(99L).username("other").build();
        when(taskRepository.findById(100L)).thenReturn(Optional.of(task));

        assertThrows(BadRequestException.class,
                () -> taskService.updateTaskStatus(100L, new UpdateTaskStatusDTO(TaskStatus.COMPLETED, null), otherUser));
    }
}
