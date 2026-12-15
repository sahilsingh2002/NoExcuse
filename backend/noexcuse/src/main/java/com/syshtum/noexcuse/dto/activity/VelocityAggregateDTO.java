package com.syshtum.noexcuse.dto.activity;

public record VelocityAggregateDTO(
    Long estimatedDurationMinutes,
    Long durationMinutes,
    Long count
) {
    
}
