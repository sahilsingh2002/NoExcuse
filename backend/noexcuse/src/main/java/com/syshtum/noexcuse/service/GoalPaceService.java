package com.syshtum.noexcuse.service;

import java.time.Clock;
import java.time.temporal.ChronoUnit;

import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;

import com.syshtum.noexcuse.repository.goal.GoalRepository;
import com.syshtum.noexcuse.repository.activity.ProgressLogRepository;
import com.syshtum.noexcuse.repository.roadmap.TaskRepository;
import com.syshtum.noexcuse.dto.goal_pace.GoalPaceResponseDTO;
import com.syshtum.noexcuse.exception.BadRequestException;
import com.syshtum.noexcuse.model.goal.Goal;
import java.time.LocalDate;
import com.syshtum.noexcuse.model.roadmap.Task;
import com.syshtum.noexcuse.model.roadmap.TaskStatus;
import java.util.List;
import java.util.ArrayList;
import com.syshtum.noexcuse.dto.goal_pace.SimulatePaceRequestDTO;
import com.syshtum.noexcuse.model.user.User;
import java.util.Optional;
import org.springframework.transaction.annotation.Transactional;
import com.syshtum.noexcuse.dto.goal_pace.RebalanceGoalRequestDTO;
import com.syshtum.noexcuse.dto.roadmap.TaskResponseDTO;
import java.util.stream.Collectors;
import org.springframework.context.ApplicationEventPublisher;
import com.syshtum.noexcuse.events.TaskChangedEvent;

@Service
@RequiredArgsConstructor
public class GoalPaceService {
    private final Clock clock;
    private final TaskRepository taskRepository;
    private final GoalRepository goalRepository;
    private final ProgressLogRepository progressLogRepository;
    private final ActivityService activityService;
    private final ApplicationEventPublisher eventPublisher;
    public GoalPaceResponseDTO getGoalPace(Long goalId, User user) {
        Goal goal = getGoal(goalId, user);
        Long remainingMinutes = taskRepository.getRemainingMinutesForGoal(goalId);
        Double remainingHrs = (remainingMinutes != null ? remainingMinutes : 0L) / 60.0;
        Double paceMultiplier = activityService.getVelocityAggregate(user);
        remainingHrs *= paceMultiplier;
        Long daysRemaining = Math.max(1, ChronoUnit.DAYS.between(LocalDate.now(clock.withZone(user.zone())), goal.getTargetDate()));
        double hoursPerDay = safeHours(goal.getHoursPerDay() != null ? goal.getHoursPerDay().doubleValue() : null);
        Double currentHrs = daysRemaining * hoursPerDay;
        double hourdiff = remainingHrs - currentHrs;
        double extraDays = hourdiff / hoursPerDay;
        Double requiredHoursPerDay = remainingHrs / daysRemaining;
        LocalDate projectedCompletionDate = LocalDate.now(clock.withZone(user.zone()))
                .plusDays((long) Math.ceil(remainingHrs / hoursPerDay));
        long activeDays = progressLogRepository.countDistinctActiveDaysByGoalIdAndUserId(goalId,
                goal.getUser().getId(), goal.getUser().getTimeZone());
        Long pastSkippedDays = Math.max(0L, ChronoUnit.DAYS.between(goal.getCreatedAt().toLocalDate(), LocalDate.now(clock.withZone(user.zone()))) - activeDays);
        GoalPaceResponseDTO.RebalanceOptions rebalanceOptions;
        GoalPaceResponseDTO.GoalPaceStatus status;
        if (hourdiff <= 0) {
            status = GoalPaceResponseDTO.GoalPaceStatus.ON_TRACK;
            rebalanceOptions = null;
        } else {
            if (extraDays <= 2) {
                status = GoalPaceResponseDTO.GoalPaceStatus.BEHIND;

            } else {
                status = GoalPaceResponseDTO.GoalPaceStatus.DEADLINE_AT_RISK;
            }
            List<Task> tasks = taskRepository.findIncompleteTasksToTrim(goalId);
            double hd = hourdiff;
            List<TaskResponseDTO> prunableTasks = new ArrayList<>();
            for (Task task : tasks) {
                hd -= (task.getEstimatedDurationMinutes() != null ? task.getEstimatedDurationMinutes()*paceMultiplier : 0) / 60.0;
                prunableTasks.add(new TaskResponseDTO(task));
                if (hd <= 0){
                    break;
                }
            }
            rebalanceOptions = new GoalPaceResponseDTO.RebalanceOptions(
                    remainingHrs / daysRemaining,
                    projectedCompletionDate,
                    prunableTasks.stream().mapToDouble(t -> (t.getEstimatedDurationMinutes() != null ? t.getEstimatedDurationMinutes()*paceMultiplier : 0) / 60.0).sum(),
                    prunableTasks.size(),
                    prunableTasks
            );
        }
            List<TaskResponseDTO>skippedTasks = taskRepository.findSkippedTasksByGoalId(goalId, user.getId()).stream().map(TaskResponseDTO::new).collect(Collectors.toList());
            return new GoalPaceResponseDTO(goalId, status, daysRemaining, remainingHrs, hoursPerDay, requiredHoursPerDay,
                    projectedCompletionDate, pastSkippedDays, rebalanceOptions, skippedTasks, paceMultiplier);
    }

    public GoalPaceResponseDTO simulatePace(Long goalId, SimulatePaceRequestDTO request, User user){
        Goal goal = getGoal(goalId, user);
        Double effectiveHoursPerDay = safeHours(request.suggestedHoursPerDay() != null ? request.suggestedHoursPerDay() : (goal.getHoursPerDay() != null ? goal.getHoursPerDay().doubleValue() : null));
        Double paceMultiplier = activityService.getVelocityAggregate(user);
        LocalDate effectiveTargetDate = request.simulatedTargetDate() != null ? request.simulatedTargetDate() : goal.getTargetDate();
        List<Long> taskIdsToSkip = request.taskIds() != null ? request.taskIds() : new ArrayList<>();
        List<Long> taskIdsToRestore = request.taskIdsToRestore() != null ? request.taskIdsToRestore() : new ArrayList<>();
        List<Task> tasksToSkip = taskIdsToSkip.isEmpty() ? new ArrayList<>() : taskRepository.findByIdInAndUserIdAndStatusIn(taskIdsToSkip, user.getId(), goalId, List.of(TaskStatus.TODO, TaskStatus.IN_PROGRESS));
        List<Task> tasksToRestore = taskIdsToRestore.isEmpty() ? new ArrayList<>() : taskRepository.findByIdInAndUserIdAndStatusIn(taskIdsToRestore, user.getId(), goalId, List.of(TaskStatus.SKIPPED));
        Long remaining = taskRepository.getRemainingMinutesForGoal(goalId);
        Double remainingHours = remaining != null ? remaining / 60.0 : 0.0;
        remainingHours += tasksToRestore.stream().mapToDouble(t -> (t.getEstimatedDurationMinutes() != null ? t.getEstimatedDurationMinutes() : 0) / 60.0).sum();
        Double trimHours = tasksToSkip.stream().mapToDouble(t -> (t.getEstimatedDurationMinutes() != null ? t.getEstimatedDurationMinutes() : 0) / 60.0).sum();
        Double remainingHoursAfterTrim = Math.max(0.0, remainingHours - trimHours);
        remainingHoursAfterTrim *= paceMultiplier;
        Long daysRemaining = Math.max(1, ChronoUnit.DAYS.between(LocalDate.now(clock.withZone(user.zone())), effectiveTargetDate));
        Double hourDiff = remainingHoursAfterTrim - (daysRemaining * effectiveHoursPerDay);
        Long extraDays = (long) Math.ceil(hourDiff / effectiveHoursPerDay);
        Double requiredHoursPerDay = remainingHoursAfterTrim / daysRemaining;
        LocalDate projectedCompletionDate = LocalDate.now(clock.withZone(user.zone())).plusDays((long) Math.ceil(remainingHoursAfterTrim / effectiveHoursPerDay));
        GoalPaceResponseDTO.GoalPaceStatus status;
        GoalPaceResponseDTO.RebalanceOptions rebalanceOptions = null;
        if (hourDiff <= 0) {
            status = GoalPaceResponseDTO.GoalPaceStatus.ON_TRACK;
        } else {
            if (extraDays <= 2) {
                status = GoalPaceResponseDTO.GoalPaceStatus.BEHIND;
            } else {
                status = GoalPaceResponseDTO.GoalPaceStatus.DEADLINE_AT_RISK;
            }
        }
        return new GoalPaceResponseDTO(goalId, status, daysRemaining, remainingHoursAfterTrim, effectiveHoursPerDay, requiredHoursPerDay, projectedCompletionDate, 0L, rebalanceOptions, List.of(), paceMultiplier);
    }

    @Transactional
    public GoalPaceResponseDTO applyRebalance(Long goalId, RebalanceGoalRequestDTO request, User user){
        Goal goal = getGoal(goalId, user);
        List<Long> taskIdsToSkip = request.taskIdsToSkip() != null ? request.taskIdsToSkip().stream().distinct().toList() : new ArrayList<>();
        List<Long> taskIdsToRestore = request.taskIdsToRestore() != null ? request.taskIdsToRestore().stream().distinct().toList() : new ArrayList<>();
        if(request.newHoursPerDay() != null){
            if(request.newHoursPerDay() < 1 || request.newHoursPerDay() > 24){
                throw new BadRequestException("New hours per day must be between 1 and 24");
            }
            goal.setHoursPerDay((int) Math.round(request.newHoursPerDay()));
        }
        if(request.newTargetDate() != null){
            if(!request.newTargetDate().isAfter(LocalDate.now(clock.withZone(user.zone())))){
                throw new BadRequestException("New target date must be in the future");
            }
            goal.setTargetDate(request.newTargetDate());
        }
        if(!taskIdsToSkip.isEmpty()){
            List<Task> tasks = taskRepository.findByIdInAndUserIdAndStatusIn(taskIdsToSkip, user.getId(), goalId, List.of(TaskStatus.TODO, TaskStatus.IN_PROGRESS));
            if(tasks.size() != taskIdsToSkip.size()){
                throw new BadRequestException("Some tasks not found");
            }
            for(Task task : tasks){
                task.setStatus(TaskStatus.SKIPPED);
            }
            taskRepository.saveAll(tasks);
        }
        if(!taskIdsToRestore.isEmpty()){
            List<Task> tasks = taskRepository.findByIdInAndUserIdAndStatusIn(taskIdsToRestore, user.getId(), goalId, List.of(TaskStatus.SKIPPED));
            if(tasks.size() != taskIdsToRestore.size()){
                throw new BadRequestException("Some tasks not found");
            }
            for(Task task : tasks){
                task.setStatus(TaskStatus.TODO);
            }
            taskRepository.saveAll(tasks);
        }
        goalRepository.save(goal);
        eventPublisher.publishEvent(new TaskChangedEvent(user.getId()));
        return getGoalPace(goalId, user);
        
    }

    private Goal getGoal(Long goalId, User user){
        Optional<Goal> goalOptional = goalRepository.findByIdAndUserId(goalId, user.getId());
        if (goalOptional.isEmpty()) {
            throw new BadRequestException("Goal not found");
        }
        return goalOptional.get();
    }

    private double safeHours(Double hours) {
        return (hours != null && hours > 0.0) ? hours : 1.0;
    }
}
