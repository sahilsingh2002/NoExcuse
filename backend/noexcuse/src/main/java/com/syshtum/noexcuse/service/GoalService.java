
package com.syshtum.noexcuse.service;

import com.syshtum.noexcuse.repository.roadmap.TaskRepository;
import java.util.List;

import com.syshtum.noexcuse.model.user.User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.syshtum.noexcuse.exception.BadRequestException;
import lombok.RequiredArgsConstructor;
import java.util.Arrays;

import com.syshtum.noexcuse.dto.goal.CreateCustomGoalRequestDTO;
import com.syshtum.noexcuse.dto.goal.CreateGoalFromTemplateRequestDTO;
import com.syshtum.noexcuse.dto.goal.GoalDomainResponseDTO;
import com.syshtum.noexcuse.dto.goal.GoalResponseDTO;
import com.syshtum.noexcuse.model.goal.Goal;
import com.syshtum.noexcuse.model.goal.GoalDifficulty;
import com.syshtum.noexcuse.model.goal.GoalDomain;
import com.syshtum.noexcuse.model.goal.GoalTemplate;
import com.syshtum.noexcuse.repository.goal.GoalRepository;
import com.syshtum.noexcuse.repository.goal.GoalTemplateRepository;
import com.syshtum.noexcuse.model.roadmap.TaskStatus;
import com.syshtum.noexcuse.model.roadmap.Task;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class GoalService {

    private final TaskRepository taskRepository;
    private final GoalRepository goalRepository;
    private final GoalTemplateRepository goalTemplateRepository;
    private final RoadmapService roadmapService;

    public List<GoalDomainResponseDTO> getGoalDomains() {
        System.out.println("Fetching goal domains from GoalDomain enum");
        List<GoalDomainResponseDTO> goalDomains = Arrays.stream(GoalDomain.values())
                .map(domain -> new GoalDomainResponseDTO(
                        domain.getDisplayName(),
                        domain.getImageUrl(),
                        domain.getDescription(),
                        domain.getThemeColor()))
                .toList();

        if (goalDomains.isEmpty()) {
            throw new BadRequestException("No goal domains found");
        }
        return goalDomains;
    }

    public List<GoalTemplate> getGoals(String domain) {
        GoalDomain goalDomain;
        try {
            String formattedDomain = domain.toUpperCase().replace(" ", "_").replace("-", "_");
            goalDomain = GoalDomain.valueOf(formattedDomain);
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Invalid goal domain: " + domain.toUpperCase());
        }

        List<GoalTemplate> goals = goalTemplateRepository.findByDomainAndIsActiveTrue(goalDomain);
        if (goals.isEmpty()) {
            throw new BadRequestException("No goals found for domain: " + domain);
        }

        return goals;
    }

    public GoalResponseDTO getGoalById(Long id, User user) {
        Goal goal = goalRepository.findById(id)
                .orElseThrow(() -> new BadRequestException("Can't Find Goal with id: " + id));
        if(!Objects.equals(goal.getUser().getId(),user.getId())) {
            throw new BadRequestException("You are not authorized to access this goal");
        }
        return toDTOWithProgress(goal);
    }

    @Transactional
    public GoalResponseDTO createGoalFromTemplate(User user, CreateGoalFromTemplateRequestDTO request) {
        // Validate the goalRequestDTO here (e.g., check for null values, valid dates,
        // etc.)
        Goal goal = new Goal();
        goal.setUser(user);
        goal.setTargetDate(request.targetDate());
        goal.setHoursPerDay(request.hoursPerDay());
        goal.setCustomDescription(request.customDescription());
        GoalTemplate goalTemplate = goalTemplateRepository.findById(request.goalTemplateId())
                .orElseThrow(
                        () -> new BadRequestException("Can't Find Goal Template with id: " + request.goalTemplateId()));
        goal.setTitle(goalTemplate.getTitle());
        goal.setDescription(goalTemplate.getDescription());
        goal.setDomain(goalTemplate.getDomain());
        goal.setDifficultyLevel(goalTemplate.getDifficultyLevel());
        goal.setGoalTemplate(goalTemplate);

        goal = goalRepository.save(goal);

        // Auto-generate starter curriculum roadmap with topics and tasks
        roadmapService.createStarterRoadmapForGoal(goal, goalTemplate);

        return toDTOWithProgress(goal);
    }

    @Transactional
    public GoalResponseDTO createCustomGoal(User user, CreateCustomGoalRequestDTO request) {

        Goal goal = new Goal();
        goal.setUser(user);
        goal.setTargetDate(request.targetDate());
        goal.setTitle(request.title());
        goal.setHoursPerDay(request.hoursPerDay());
        goal.setCustomDescription(request.customDescription());
        goal.setDescription(request.description());
        goal.setDomain(request.domain());
        goal.setDifficultyLevel(GoalDifficulty.MEDIUM); // by default medium
        goal.setGoalTemplate(null); // Custom goals don't have a template
        goal = goalRepository.save(goal);
        // Auto-generate starter curriculum roadmap with topics and tasks
        roadmapService.createStarterRoadmapForGoal(goal, null);
        return toDTOWithProgress(goal);
    }

    public List<GoalResponseDTO> getUserGoals(User user) {
        List<Goal> userGoals = goalRepository.findByUserId(user.getId());
        return userGoals.stream().map(this::toDTOWithProgress).toList();
    }

    private GoalResponseDTO toDTOWithProgress(Goal goal) {
        long total_tasks = taskRepository.countByLearningUnitRoadmapGoalIdAndStatusIn(goal.getId(), List.of(TaskStatus.TODO, TaskStatus.IN_PROGRESS, TaskStatus.COMPLETED));
        long completed_tasks = taskRepository.countByLearningUnitRoadmapGoalIdAndStatusIn(goal.getId(), List.of(TaskStatus.COMPLETED));
        Task nextTask = taskRepository.findFirstByLearningUnitRoadmapGoalIdAndStatusInOrderByLearningUnitOrderIndexAscOrderIndexAsc(goal.getId(), List.of(TaskStatus.TODO, TaskStatus.IN_PROGRESS));
        GoalResponseDTO goalResponseDTO = new GoalResponseDTO(goal);
        if(nextTask != null){
            goalResponseDTO.setNextTaskTitle(nextTask.getTitle());
            goalResponseDTO.setNextTaskId(nextTask.getId());
            goalResponseDTO.setNextTaskDurationMinutes(nextTask.getEstimatedDurationMinutes());
        }
        Integer progress = total_tasks > 0 ? (int) Math.round(((double) completed_tasks / total_tasks) * 100) : 0;
        goalResponseDTO.setProgress(progress);
        return goalResponseDTO;
    }
}
