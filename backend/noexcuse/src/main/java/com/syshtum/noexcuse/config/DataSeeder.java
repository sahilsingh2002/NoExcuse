package com.syshtum.noexcuse.config;

import com.syshtum.noexcuse.model.goal.GoalDifficulty;
import com.syshtum.noexcuse.model.goal.GoalDomain;
import com.syshtum.noexcuse.model.goal.GoalTemplate;
import com.syshtum.noexcuse.repository.goal.GoalTemplateRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final GoalTemplateRepository goalTemplateRepository;

    @Override
    public void run(String... args) throws Exception {
        // Only seed if the database is empty (or you can clear it first)
        if (goalTemplateRepository.count() == 0) {
            seedGoalTemplates();
        }
    }

    private void seedGoalTemplates() {
        List<GoalTemplate> templates = List.of(
            // INTERVIEW PREP
            GoalTemplate.builder()
                .title("Crack FAANG Interviews")
                .description("A comprehensive 90-day roadmap covering all major DSA patterns, System Design, and behavioral prep.")
                .domain(GoalDomain.INTERVIEW_PREP)
                .color("#3B82F6") // Blue
                .iconUrl("/images/templates/faang.png")
                .estimatedDurationDays(90)
                .isActive(true)
                .difficultyLevel(GoalDifficulty.HARD)
                .build(),
            
            GoalTemplate.builder()
                .title("DSA Fundamentals")
                .description("Master the basics: Arrays, Strings, Two Pointers, and Sliding Window. Perfect for beginners.")
                .domain(GoalDomain.INTERVIEW_PREP)
                .color("#60A5FA") // Lighter Blue
                .iconUrl("/images/templates/dsa.png")
                .estimatedDurationDays(30)
                .isActive(true)
                .difficultyLevel(GoalDifficulty.EASY)
                .build(),

            // LEARN TECHNOLOGY
            GoalTemplate.builder()
                .title("Master Spring Boot")
                .description("Learn REST APIs, Spring Security, JPA/Hibernate, and microservices architecture.")
                .domain(GoalDomain.LEARN_TECHNOLOGY)
                .color("#10B981") // Emerald Green
                .iconUrl("/images/templates/spring.png")
                .estimatedDurationDays(60)
                .isActive(true)
                .difficultyLevel(GoalDifficulty.MEDIUM)
                .build(),

            GoalTemplate.builder()
                .title("React Deep Dive")
                .description("Master hooks, fiber architecture, performance optimization, and state management.")
                .domain(GoalDomain.LEARN_TECHNOLOGY)
                .color("#34D399") // Lighter Green
                .iconUrl("/images/templates/react.png")
                .estimatedDurationDays(45)
                .isActive(true)
                .difficultyLevel(GoalDifficulty.MEDIUM)
                .build(),

            // CAREER SWITCH
            GoalTemplate.builder()
                .title("Non-Tech to Developer")
                .description("A complete 6-month roadmap taking you from zero coding knowledge to building full-stack web apps.")
                .domain(GoalDomain.CAREER_SWITCH)
                .color("#8B5CF6") // Violet
                .iconUrl("/images/templates/career.png")
                .estimatedDurationDays(180)
                .isActive(true)
                .difficultyLevel(GoalDifficulty.HARD)
                .build()
        );

        goalTemplateRepository.saveAll(templates);
        System.out.println("✅ Seeded new Tech-focused Goal Templates!");
    }
}
