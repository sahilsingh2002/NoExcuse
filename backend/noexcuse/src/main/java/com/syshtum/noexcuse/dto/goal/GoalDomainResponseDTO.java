package com.syshtum.noexcuse.dto.goal;

public record GoalDomainResponseDTO(
    String displayName,
    String imageUrl,
    String description,
    String themeColor
) {}
