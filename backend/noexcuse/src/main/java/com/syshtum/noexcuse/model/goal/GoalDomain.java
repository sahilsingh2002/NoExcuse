package com.syshtum.noexcuse.model.goal;

import lombok.AllArgsConstructor;
import lombok.Getter;

@AllArgsConstructor
@Getter
public enum GoalDomain {
    STUDY(
        "Study",
        "/images/domains/study.png", //TODO: store image name
        "Prepare for exams, certifications, and academic learning.",
        "#3B82F6"
    ),

    CAREER(
        "Career",
        "/images/domains/career.png",
        "Advance your career, switch jobs, or build professional skills.",
        "#10B981"
    ),

    FITNESS(
        "Fitness",
        "/images/domains/fitness.png",
        "Improve your physical health through workouts and healthy habits.",
        "#EF4444"
    ),

    LANGUAGE(
        "Language",
        "/images/domains/language.png",
        "Learn and practice a new language consistently.",
        "#8B5CF6"
    ),

    BUSINESS(
        "Business",
        "/images/domains/business.png",
        "Build a business, grow revenue, or improve entrepreneurial skills.",
        "#F59E0B"
    ),

    CUSTOM(
        "Custom",
        "/images/domains/custom.png",
        "Create your own personalized goal from scratch.",
        "#6B7280"
    );

    private final String displayName;
    private final String imageUrl;
    private final String description;
    private final String themeColor;
}
