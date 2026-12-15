package com.syshtum.noexcuse.listeners;

import com.syshtum.noexcuse.model.activity.ProgressLog;
import com.syshtum.noexcuse.model.user.User;
import com.syshtum.noexcuse.repository.activity.ProgressLogRepository;
import com.syshtum.noexcuse.repository.user.UserRepository;

import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;
import com.syshtum.noexcuse.events.TaskCompletedEvent;
import org.springframework.stereotype.Component;
import lombok.RequiredArgsConstructor;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import com.syshtum.noexcuse.exception.BadRequestException;

@Component
@RequiredArgsConstructor
public class ActivityLogListener {
    private final ProgressLogRepository progressLogRepository;
    private final UserRepository userRepository;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void onTaskCompleted(TaskCompletedEvent event) {
        User user = userRepository.findById(event.user().getId()).orElseThrow(() -> new BadRequestException("User not found"));
        ProgressLog log = ProgressLog.builder()
                .user(user)
                .taskId(event.taskId())
                .goalId(event.goalId())
                .learningUnitId(event.learningUnitId())
                .taskTitle(event.taskTitle())
                .durationMinutes(event.durationMinutes())
                .estimatedDurationMinutes(event.estimatedDurationMinutes())
                .completedAt(event.completedAt())
                .build();
        LocalDate today = event.completedAt().toLocalDate();
        Integer currentStreak = user.getCurrentStreak() == null ? 0 : user.getCurrentStreak();
        if(user.getLastActiveDate() == null || user.getLastActiveDate().equals(today.minusDays(1))){
            user.setCurrentStreak(currentStreak + 1);
            user.setLastActiveDate(today);
        }
        else if(user.getLastActiveDate().equals(today)){
        }
        else{
            user.setCurrentStreak(1);
            user.setLastActiveDate(today);
        }
        userRepository.save(user);


        progressLogRepository.save(log);
    }
}
