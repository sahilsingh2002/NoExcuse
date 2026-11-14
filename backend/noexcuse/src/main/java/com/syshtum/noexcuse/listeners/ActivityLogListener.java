package com.syshtum.noexcuse.listeners;

import com.syshtum.noexcuse.model.activity.ProgressLog;
import com.syshtum.noexcuse.repository.activity.ProgressLogRepository;

import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;
import com.syshtum.noexcuse.events.TaskCompletedEvent;
import org.springframework.stereotype.Component;
import lombok.RequiredArgsConstructor;
import org.springframework.transaction.annotation.Transactional;

@Component
@RequiredArgsConstructor
public class ActivityLogListener {
    private final ProgressLogRepository progressLogRepository;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void onTaskCompleted(TaskCompletedEvent event) {
        ProgressLog log = ProgressLog.builder()
                .user(event.user())
                .taskId(event.taskId())
                .goalId(event.goalId())
                .learningUnitId(event.learningUnitId())
                .taskTitle(event.taskTitle())
                .durationMinutes(event.durationMinutes())
                .completedAt(event.completedAt())
                .build();

        progressLogRepository.save(log);
    }
}
