package com.syshtum.noexcuse.service;

import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;
import com.syshtum.noexcuse.dto.roadmap.TaskResponseDTO;
import com.syshtum.noexcuse.dto.roadmap.TaskRequestDTO;
import com.syshtum.noexcuse.repository.roadmap.TaskRepository;

import org.springframework.transaction.annotation.Transactional;
import com.syshtum.noexcuse.repository.roadmap.LearningUnitRepository;
import com.syshtum.noexcuse.model.roadmap.LearningUnit;
import com.syshtum.noexcuse.exception.BadRequestException;
import com.syshtum.noexcuse.model.roadmap.Task;
import com.syshtum.noexcuse.model.roadmap.TaskStatus;
import com.syshtum.noexcuse.dto.goal.UpdateTaskStatusDTO;
import com.syshtum.noexcuse.model.user.User;
import java.time.Clock;
import java.time.ZoneOffset;
import java.time.LocalDateTime;
import java.time.LocalDate;
import java.util.List;
import java.util.Objects;
import com.syshtum.noexcuse.dto.streaks.StreakResponseDTO;
import com.syshtum.noexcuse.events.TaskCompletedEvent;
import com.syshtum.noexcuse.events.TaskChangedEvent;
import com.syshtum.noexcuse.dto.roadmap.UpdateTaskRequestDTO;
import com.syshtum.noexcuse.dto.roadmap.MyDayTaskResponseDTO;
import com.syshtum.noexcuse.repository.activity.ProgressLogRepository;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Pageable;

import com.syshtum.noexcuse.repository.user.UserRepository;
import com.syshtum.noexcuse.model.roadmap.TaskType;

@Service
@RequiredArgsConstructor
public class TaskService {
    private final Clock clock;
    private final TaskRepository taskRepository;
    private final LearningUnitRepository learningUnitRepository;
    private final ApplicationEventPublisher eventPublisher;
    private final ProgressLogRepository progressLogRepository;
    private final UserRepository userRepository;

    public TaskResponseDTO createTask(Long unitId, TaskRequestDTO taskRequest, User user) {
        LearningUnit learningUnit = learningUnitRepository.findById(unitId)
                .orElseThrow(() -> new BadRequestException("Learning unit not found"));
        if (!Objects.equals(learningUnit.getRoadmap().getGoal().getUser().getId(), user.getId())) {
            throw new BadRequestException("User does not own this learning unit");
        }
        Task taskEntity = taskRequest.toTask(learningUnit.getTasks().size());
        learningUnit.addTask(taskEntity);
        taskRepository.save(taskEntity);
        eventPublisher.publishEvent(new TaskChangedEvent(user.getId()));
        return new TaskResponseDTO(taskEntity);
    }

    @Transactional
    public TaskResponseDTO updateTaskStatus(Long taskId, UpdateTaskStatusDTO updateTaskStatusDTO, User user) {
        Task taskEntity = taskRepository.findById(taskId).orElseThrow(() -> new BadRequestException("Task not found"));
        if (!Objects.equals(taskEntity.getLearningUnit().getRoadmap().getGoal().getUser().getId(), user.getId())) {
            throw new BadRequestException("User does not own this task");
        }
        boolean wasCompleted = taskEntity.getStatus() == TaskStatus.COMPLETED;
        boolean completingReview = taskEntity.getType() == TaskType.REVIEW && updateTaskStatusDTO.status() == TaskStatus.COMPLETED;
        taskEntity.setStatus(updateTaskStatusDTO.status());
        if(completingReview){
            taskEntity.setRecallPassed(updateTaskStatusDTO.recallPassed());
        }
        if (!wasCompleted && updateTaskStatusDTO.status() == TaskStatus.COMPLETED) {
            taskEntity.setCompletedAt(LocalDateTime.now(clock));
            Integer duration = (updateTaskStatusDTO.duration() != null) ? updateTaskStatusDTO.duration()
                    : taskEntity.getEstimatedDurationMinutes();

            eventPublisher.publishEvent(new TaskCompletedEvent(
                    taskEntity.getId(),
                    user,
                    taskEntity.getLearningUnit().getRoadmap().getGoal().getId(),
                    taskEntity.getLearningUnit().getId(),
                    taskEntity.getTitle(),
                    duration,
                    taskEntity.getEstimatedDurationMinutes(),
                    LocalDateTime.now(clock)));
        } 
        else if (updateTaskStatusDTO.status() != TaskStatus.COMPLETED) {
            taskEntity.setCompletedAt(null);
        }
        taskRepository.save(taskEntity);
        if (wasCompleted && updateTaskStatusDTO.status() != TaskStatus.COMPLETED) {
            User managedUser = userRepository.findById(user.getId()).orElseThrow(() -> new BadRequestException("User not found"));
            progressLogRepository.deleteByTaskIdAndUserId(taskEntity.getId(), managedUser.getId());
            List<LocalDate> activeDays = progressLogRepository.findDistinctActiveDaysByUserId(managedUser.getId(), managedUser.getTimeZone());
            LocalDate latestCompletedAt = activeDays.isEmpty() ? null : activeDays.get(0);
            managedUser.setLastActiveDate(latestCompletedAt);
            long currentStreak = 0;
            LocalDate today = LocalDate.now(clock.withZone(managedUser.zone()));
            if(latestCompletedAt != null) {
                if(latestCompletedAt.isEqual(today.minusDays(1))) {
                    today = today.minusDays(1);
                }
                for(LocalDate date : activeDays) {
                    if(date.isEqual(today)) {
                        currentStreak++;
                        today = today.minusDays(1);
                    } else {
                        break;
                    }
                }
            }
            managedUser.setCurrentStreak((int) currentStreak);
            userRepository.save(managedUser);

        }
        eventPublisher.publishEvent(new TaskChangedEvent(user.getId()));
        return new TaskResponseDTO(taskEntity);
    }

    public StreakResponseDTO getStreak(User user) {
        Integer streak = user.getCurrentStreak();
        LocalDate lastActiveDate = user.getLastActiveDate();
        LocalDate today = LocalDate.now(clock.withZone(user.zone()));
        if(lastActiveDate == null || lastActiveDate.isBefore(today.minusDays(1))) return new StreakResponseDTO(0);
        return new StreakResponseDTO(streak != null ? streak : 0);
    }

    public TaskResponseDTO updateTask(Long taskId, UpdateTaskRequestDTO updateTaskRequest, User user) {
        Task task = taskRepository.findById(taskId).orElseThrow(() -> new BadRequestException("Task not found"));
        if (!Objects.equals(task.getLearningUnit().getRoadmap().getGoal().getUser().getId(), user.getId())) {
            throw new BadRequestException("User does not own this task");
        }
        updateTaskRequest.applyTo(task);
        taskRepository.save(task);
        eventPublisher.publishEvent(new TaskChangedEvent(user.getId()));
        return new TaskResponseDTO(task);
    }

    public boolean deleteTask(Long taskId, User user) {
        Task task = taskRepository.findById(taskId).orElseThrow(() -> new BadRequestException("Task not found"));
        if (!Objects.equals(task.getLearningUnit().getRoadmap().getGoal().getUser().getId(), user.getId())) {
            throw new BadRequestException("User does not own this task");
        }
        taskRepository.delete(task);
        eventPublisher.publishEvent(new TaskChangedEvent(user.getId()));
        return true;
    }

    public List<MyDayTaskResponseDTO> getAllTasks(User user, Pageable pageable) {
        return taskRepository.findMyDayTasks(user.getId(),
                LocalDate.now(clock.withZone(user.zone())).atStartOfDay(user.zone()).withZoneSameInstant(ZoneOffset.UTC).toLocalDateTime(), pageable).stream()
                .map(MyDayTaskResponseDTO::fromTask).toList();
    }

    @Transactional
    public TaskResponseDTO reviewTask(Long unitId, User user) {
        LearningUnit learningUnit = learningUnitRepository.findById(unitId)
                .orElseThrow(() -> new BadRequestException("Learning unit not found"));
        if (!Objects.equals(learningUnit.getRoadmap().getGoal().getUser().getId(), user.getId())) {
            throw new BadRequestException("User does not own this learning unit");
        }
        Task taskEntity = taskRepository.findFirstByLearningUnitIdAndTypeInAndStatusInOrderByOrderIndexAsc(unitId, List.of(TaskType.REVIEW), List.of(TaskStatus.TODO, TaskStatus.IN_PROGRESS));
        if (taskEntity != null){
            return new TaskResponseDTO(taskEntity);
        }
        List<Task> sources = taskRepository.findByLearningUnitIdAndTypeInAndStatusOrderByCompletedAtAscIdAsc(unitId, List.of(TaskType.SOLVE_PROBLEM, TaskType.PRACTICE_SET), TaskStatus.COMPLETED);
        String title;
        String description;
        int minutes;
        if(sources.isEmpty()){
            title = "Review: " + learningUnit.getTitle();
            description = "Review the learning unit " + learningUnit.getTitle();
            minutes = 30;
        }
        else{
            long drillsDone = taskRepository.countByLearningUnitIdAndTypeAndStatus(unitId, TaskType.REVIEW, TaskStatus.COMPLETED);
            Task source = sources.get((int) (drillsDone % sources.size()));
            title = "Re-solve: " + source.getTitle();
            description = "Recall drill: solve without hints. Original: " + source.getTitle();
            minutes = Math.min(source.getEstimatedDurationMinutes(), 30);
        }
        taskEntity = Task.builder()
        .title(title.substring(0, Math.min(title.length(), 100)))
        .description(description)
        .estimatedDurationMinutes(minutes)
        .orderIndex(learningUnit.getTasks().size())
        .type(TaskType.REVIEW)
        .build();
        learningUnit.addTask(taskEntity);
        taskRepository.saveAndFlush(taskEntity);
        eventPublisher.publishEvent(new TaskChangedEvent(user.getId()));
        return new TaskResponseDTO(taskEntity);
    }
}
