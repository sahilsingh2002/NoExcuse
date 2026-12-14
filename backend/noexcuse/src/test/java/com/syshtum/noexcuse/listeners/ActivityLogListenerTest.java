package com.syshtum.noexcuse.listeners;

import com.syshtum.noexcuse.events.TaskCompletedEvent;
import com.syshtum.noexcuse.model.activity.ProgressLog;
import com.syshtum.noexcuse.model.user.User;
import com.syshtum.noexcuse.model.user.UserRole;
import com.syshtum.noexcuse.repository.activity.ProgressLogRepository;
import com.syshtum.noexcuse.repository.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ActivityLogListenerTest {

    @Mock
    private ProgressLogRepository progressLogRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private ActivityLogListener listener;

    @Test
    void onTaskCompleted_reloadsUserNullGuardsStreakAndUpdatesConsecutiveDays() {
        LocalDateTime now = LocalDateTime.now();
        LocalDate today = now.toLocalDate();

        User detachedUser = User.builder().id(1L).build();
        User managedUser = User.builder()
                .id(1L)
                .username("sahil")
                .name("Sahil")
                .email("sahil@example.com")
                .passwordHash("hash")
                .role(UserRole.USER)
                .currentStreak(null)
                .lastActiveDate(today.minusDays(1))
                .build();

        when(userRepository.findById(1L)).thenReturn(Optional.of(managedUser));

        listener.onTaskCompleted(new TaskCompletedEvent(100L, detachedUser, 10L, 20L, "Two Sum", 45, 30, now));

        assertEquals(1, managedUser.getCurrentStreak());
        assertEquals(today, managedUser.getLastActiveDate());
        verify(userRepository).save(managedUser);

        ArgumentCaptor<ProgressLog> logCaptor = ArgumentCaptor.forClass(ProgressLog.class);
        verify(progressLogRepository).save(logCaptor.capture());
        assertEquals(45, logCaptor.getValue().getDurationMinutes());
        assertEquals(30, logCaptor.getValue().getEstimatedDurationMinutes());

        // Completing a second task today keeps streak unchanged
        listener.onTaskCompleted(new TaskCompletedEvent(101L, detachedUser, 10L, 20L, "3Sum", 45, 45, now));
        assertEquals(1, managedUser.getCurrentStreak());

        // Completing after a 3-day gap resets streak to 1
        managedUser.setCurrentStreak(5);
        managedUser.setLastActiveDate(today.minusDays(3));
        listener.onTaskCompleted(new TaskCompletedEvent(102L, detachedUser, 10L, 20L, "DP", 60, 45, now));
        assertEquals(1, managedUser.getCurrentStreak());
        assertEquals(today, managedUser.getLastActiveDate());
    }
}
