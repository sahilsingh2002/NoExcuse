package com.syshtum.noexcuse.events;

import java.time.LocalDateTime;
import com.syshtum.noexcuse.model.user.User;
public record TaskCompletedEvent(Long taskId, User user, Long goalId, Long learningUnitId, String taskTitle, Integer durationMinutes,Integer estimatedDurationMinutes,LocalDateTime completedAt ) {
    
}
