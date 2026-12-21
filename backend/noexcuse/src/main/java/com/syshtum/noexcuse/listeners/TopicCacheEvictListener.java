package com.syshtum.noexcuse.listeners;

import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;

import com.syshtum.noexcuse.events.TaskChangedEvent;
import lombok.RequiredArgsConstructor;
import org.springframework.transaction.event.TransactionalEventListener;
import lombok.extern.slf4j.Slf4j;
import com.syshtum.noexcuse.service.RedisStore;

@Slf4j
@Component
@RequiredArgsConstructor
public class TopicCacheEvictListener {
    private final RedisStore redisStore;
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT, fallbackExecution = true)
    public void onTaskChanged(TaskChangedEvent event) {
        redisStore.safeDelete("topic_mastery:" + event.userId());
        log.debug("Deleted topic cache for user: {}", event.userId());
    }
}
