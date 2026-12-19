package com.syshtum.noexcuse.service;

import org.springframework.data.redis.core.script.RedisScript;
import org.springframework.stereotype.Component;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.dao.DataAccessException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import java.time.Duration;
import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class RateLimiter {
    private final StringRedisTemplate redis;
    private static final RedisScript<Long> INCR_WITH_TTL = RedisScript.of("""
            local n = redis.call("INCR", KEYS[1])
            if n == 1 then
                redis.call("EXPIRE", KEYS[1], ARGV[1])
            end
            return n
            """, Long.class);

    public long hit(String key, Duration window) {
        try {
            Long n = redis.execute(INCR_WITH_TTL, List.of(key), String.valueOf(window.toSeconds()));
            return n == null ? 0L : n;
        } catch (DataAccessException e) {
            log.warn("Rate limiter unavailable, failing open: {}", e.getMessage());
            return 0;
        }
    }

    public long count(String key) {
        try {
            String v = redis.opsForValue().get(key);
            return v == null ? 0 : Long.parseLong(v);
        } catch (DataAccessException e) {
            log.warn("Rate limiter unavailable, failing open: {}", e.getMessage());
            return 0;
        }
    }

    public void reset(String key) {
        try {
            redis.delete(key);
        } catch (DataAccessException e) {
            log.warn("Rate limiter unavailable: {}", e.getMessage());
        }
    }
}
