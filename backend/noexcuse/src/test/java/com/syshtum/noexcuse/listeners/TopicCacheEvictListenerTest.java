package com.syshtum.noexcuse.listeners;

import com.syshtum.noexcuse.events.TaskChangedEvent;
import com.syshtum.noexcuse.service.RedisStore;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
class TopicCacheEvictListenerTest {

    @Mock
    private RedisStore redisStore;

    @InjectMocks
    private TopicCacheEvictListener listener;

    @Test
    void onTaskChanged_deletesUserTopicCache() {
        listener.onTaskChanged(new TaskChangedEvent(42L));
        verify(redisStore).safeDelete("topic_mastery:42");
    }
}
