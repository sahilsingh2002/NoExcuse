package com.syshtum.noexcuse.service;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.dao.DataAccessException;
import java.time.Duration;
@Slf4j
@Component
@RequiredArgsConstructor
public class RedisStore {
    private final StringRedisTemplate redis;
    public String safeGet(String key) {
        try {
            return redis.opsForValue().get(key);
        }
        catch (DataAccessException e) {
            log.warn("Redis GET failed, failing open: {}", e.getMessage());
            return null;
        }
    }

    public void safeSet(String key, String value, Duration ttl) {
        try {
            redis.opsForValue().set(key, value, ttl);
        }
        catch (DataAccessException e) {
            log.warn("Redis SET failed, failing open: {}", e.getMessage());
        }
    }

    public void safeDelete(String key) {
        try {
            redis.delete(key);
        }
        catch (DataAccessException e) {
            log.warn("Redis DELETE failed, failing open: {}", e.getMessage());
        }
    }
}
