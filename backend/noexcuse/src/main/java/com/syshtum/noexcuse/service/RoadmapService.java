package com.syshtum.noexcuse.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;

import com.syshtum.noexcuse.repository.goal.GoalRepository;
import com.syshtum.noexcuse.repository.roadmap.LearningUnitRepository;
import com.syshtum.noexcuse.repository.roadmap.RoadmapRepository;
import com.syshtum.noexcuse.repository.roadmap.TaskRepository;
import com.syshtum.noexcuse.model.roadmap.LearningUnit;
import com.syshtum.noexcuse.model.roadmap.Roadmap;
import com.syshtum.noexcuse.model.roadmap.Task;
import com.syshtum.noexcuse.model.roadmap.TaskStatus;
import com.syshtum.noexcuse.model.roadmap.TaskType;
import com.syshtum.noexcuse.dto.roadmap.RoadmapResponseDTO;
import com.syshtum.noexcuse.model.goal.Goal;
import com.syshtum.noexcuse.model.goal.GoalTemplate;
import com.syshtum.noexcuse.model.user.User;
import com.syshtum.noexcuse.dto.roadmap.CreateRoadmapRequestDTO;
import com.syshtum.noexcuse.exception.BadRequestException;
import java.util.Objects;
import org.springframework.context.ApplicationEventPublisher;
import com.syshtum.noexcuse.events.TaskChangedEvent;

@Service
@RequiredArgsConstructor
public class RoadmapService {

    private final RoadmapRepository roadmapRepository;
    private final LearningUnitRepository learningUnitRepository;
    private final TaskRepository taskRepository;
    private final GoalRepository goalRepository;
    private final ApplicationEventPublisher eventPublisher;

    /**
     * Automatically creates a starter curriculum roadmap with initial topics and tasks.
     */
    @Transactional
    public Roadmap createStarterRoadmapForGoal(Goal goal, GoalTemplate template) {
        Roadmap roadmap = new Roadmap();
        roadmap.setGoal(goal);
        roadmap = roadmapRepository.save(roadmap);

        String title = (template != null) ? template.getTitle() : goal.getTitle();

        if (title != null && title.toLowerCase().contains("faang")) {
            seedFaangCurriculum(roadmap);
        } else if (title != null && title.toLowerCase().contains("spring")) {
            seedSpringBootCurriculum(roadmap);
        } else {
            seedDefaultCurriculum(roadmap, title != null ? title : "Goal");
        }

        eventPublisher.publishEvent(new TaskChangedEvent(goal.getUser().getId()));
        return roadmap;
    }

    private void seedFaangCurriculum(Roadmap roadmap) {
        // Topic 1: Arrays & Hashing
        LearningUnit unit1 = createUnit(roadmap, "Arrays & Hashing", 
            "Master frequency maps, hashing techniques, and prefix arrays.", 0);
        createTask(unit1, "Solve Two Sum (LeetCode #1)", "Implement O(n) hash map solution", 30, TaskType.SOLVE_PROBLEM, 0);
        createTask(unit1, "Valid Anagram (LeetCode #242)", "Check character frequency counts", 20, TaskType.SOLVE_PROBLEM, 1);
        createTask(unit1, "Group Anagrams (LeetCode #49)", "Categorize strings by sorted key", 35, TaskType.SOLVE_PROBLEM, 2);

        // Topic 2: Two Pointers
        LearningUnit unit2 = createUnit(roadmap, "Two Pointers", 
            "Techniques for sorted arrays, palindrome validation, and bounding windows.", 1);
        createTask(unit2, "Valid Palindrome (LeetCode #125)", "Two-pointer inward traversal", 20, TaskType.SOLVE_PROBLEM, 0);
        createTask(unit2, "Two Sum II (LeetCode #167)", "Pointers from both ends on sorted array", 25, TaskType.SOLVE_PROBLEM, 1);
        createTask(unit2, "3Sum (LeetCode #15)", "Sort + two pointer scan to avoid duplicates", 45, TaskType.SOLVE_PROBLEM, 2);

        // Topic 3: Sliding Window
        LearningUnit unit3 = createUnit(roadmap, "Sliding Window", 
            "Dynamic and fixed size windows for contiguous subarrays.", 2);
        createTask(unit3, "Best Time to Buy and Sell Stock (LeetCode #121)", "Track running minimum price", 25, TaskType.SOLVE_PROBLEM, 0);
        createTask(unit3, "Longest Substring Without Repeating Characters (LeetCode #3)", "Dynamic sliding window with Set/Map", 40, TaskType.SOLVE_PROBLEM, 1);
    }

    private void seedSpringBootCurriculum(Roadmap roadmap) {
        LearningUnit unit1 = createUnit(roadmap, "Spring Core & Dependency Injection", 
            "Understand Inversion of Control, Beans lifecycle, and Spring ApplicationContext.", 0);
        createTask(unit1, "Read Spring IoC Documentation", "Understand @Component, @Service, and @Autowired", 30, TaskType.READ, 0);
        createTask(unit1, "Build Custom Bean Configuration", "Create a @Configuration class with @Bean factory methods", 45, TaskType.PRACTICE_SET, 1);

        LearningUnit unit2 = createUnit(roadmap, "REST APIs & Controllers", 
            "Build RESTful APIs with Spring MVC, Request mapping, and DTO validation.", 1);
        createTask(unit2, "Implement CRUD REST Controller", "Handle GET, POST, PUT, DELETE with ResponseEntity", 45, TaskType.PRACTICE_SET, 0);
        createTask(unit2, "Add Jakarta Bean Validation", "Apply @Valid, @NotNull, @Size with GlobalExceptionHandler", 35, TaskType.PRACTICE_SET, 1);

        LearningUnit unit3 = createUnit(roadmap, "Spring Data JPA & Hibernate", 
            "Relational mapping, bidirectional relationships, and custom query methods.", 2);
        createTask(unit3, "Create JPA Entities and Repositories", "Map @OneToMany and @ManyToOne relationships", 50, TaskType.PRACTICE_SET, 0);
    }

    private void seedDefaultCurriculum(Roadmap roadmap, String goalName) {
        LearningUnit unit1 = createUnit(roadmap, "Core Fundamentals", 
            "Build a solid theoretical and conceptual foundation for " + goalName + ".", 0);
        createTask(unit1, "Review Core Documentation", "Read standard tutorials and documentation", 30, TaskType.READ, 0);
        createTask(unit1, "Complete First Practice Exercise", "Hands-on starter implementation", 45, TaskType.SOLVE_PROBLEM, 1);

        LearningUnit unit2 = createUnit(roadmap, "Practical Implementation", 
            "Apply core knowledge to build features and solve problems.", 1);
        createTask(unit2, "Build Mini Project / Problem Set", "Independent implementation without guides", 60, TaskType.PRACTICE_SET, 0);

        LearningUnit unit3 = createUnit(roadmap, "Review & Mastery", 
            "Synthesize learning, test edge cases, and solidify retention.", 2);
        createTask(unit3, "Comprehensive Self-Assessment", "Timed review of key concepts", 45, TaskType.REVIEW, 0);
    }

    private LearningUnit createUnit(Roadmap roadmap, String title, String description, int orderIndex) {
        LearningUnit unit = new LearningUnit();
        unit.setTitle(title);
        unit.setDescription(description);
        unit.setOrderIndex(orderIndex);
        unit.setIsCompleted(false);
        roadmap.addLearningUnit(unit);
        return learningUnitRepository.save(unit);
    }

    private void createTask(LearningUnit unit, String title, String description, int duration, TaskType type, int orderIndex) {
        Task task = Task.builder()
            .title(title)
            .description(description)
            .estimatedDurationMinutes(duration)
            .type(type)
            .status(TaskStatus.TODO)
            .orderIndex(orderIndex)
            .learningUnit(unit)
            .build();
        unit.addTask(task);
        taskRepository.save(task);
    }

    public RoadmapResponseDTO createRoadmapForGoal(Long goalId, User user, CreateRoadmapRequestDTO requestDTO) {
        Goal goal = goalRepository.findById(goalId).orElse(null);
        if (goal == null) {
            throw new BadRequestException("Goal not found");
        }
        if (!Objects.equals(goal.getUser().getId(), user.getId())) {
            throw new BadRequestException("User does not own this goal");
        }
        Roadmap roadmap = new Roadmap();
        roadmap.setGoal(goal);
        roadmapRepository.save(roadmap);

        int index = 0;
        for (CreateRoadmapRequestDTO.LearningUnitInput topic : requestDTO.getTopics()) {

            LearningUnit learningUnit = topic.toLearningUnit();
            roadmap.addLearningUnit(learningUnit);
            learningUnit.setOrderIndex(index++);
            learningUnitRepository.save(learningUnit);
        }
        eventPublisher.publishEvent(new TaskChangedEvent(user.getId()));
        return new RoadmapResponseDTO(roadmap);
    }

    public RoadmapResponseDTO getRoadmapByGoalId(Long goalId, User user) {
        Goal goal = goalRepository.findById(goalId).orElse(null);
        if (goal == null) {
            throw new BadRequestException("Goal not found");
        }
        if (!Objects.equals(goal.getUser().getId(), user.getId())) {
            throw new BadRequestException("User does not own this goal");
        } 
        Roadmap roadmap = roadmapRepository.findByGoalId(goalId).orElse(null);
        if (roadmap == null) {
            throw new BadRequestException("Roadmap not found");
        }
        return new RoadmapResponseDTO(roadmap);
    }
    
}
