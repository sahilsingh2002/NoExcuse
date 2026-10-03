package com.syshtum.noexcuse.model.goal;

import lombok.AllArgsConstructor;
import lombok.Getter;

@AllArgsConstructor
@Getter
public enum GoalDomain {
    INTERVIEW_PREP(
        "INTERVIEW PREP",
        "/images/domains/interview_prep.png", //TODO: store image name
        "Prepare for technical interviews (DSA, System Design, FAANG prep).",
        "#3B82F6"
    ),

    LEARN_TECHNOLOGY(
        "LEARN TECHNOLOGY",
        "/images/domains/learn_technology.png",
        "Master new tools, frameworks, and programming languages.",
        "#10B981"
    ),

    CAREER_SWITCH(
        "CAREER SWITCH",
        "/images/domains/career_switch.png",
        "Structured roadmaps for breaking into tech or transitioning roles.",
        "#8B5CF6"
    ),

    CUSTOM(
        "CUSTOM",
        "/images/domains/custom.png",
        "Create your own personalized goal from scratch.",
        "#6B7280"
    );

    private final String displayName;
    private final String imageUrl;
    private final String description;
    private final String themeColor;
}
