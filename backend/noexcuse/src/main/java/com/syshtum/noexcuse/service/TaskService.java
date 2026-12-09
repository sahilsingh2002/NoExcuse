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
import java.time.LocalDateTime;
import java.time.LocalDate;
import java.util.List;
import java.util.Objects;
import com.syshtum.noexcuse.dto.streaks.StreakResponseDTO;
import com.syshtum.noexcuse.events.TaskCompletedEvent;
import com.syshtum.noexcuse.dto.roadmap.UpdateTaskRequestDTO;
import com.syshtum.noexcuse.dto.roadmap.MyDayTaskResponseDTO;
import com.syshtum.noexcuse.repository.activity.ProgressLogRepository;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Pageable;
import com.syshtum.noexcuse.repository.user.UserRepository;

@Service
@RequiredArgsConstructor
public class TaskService {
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
        return new TaskResponseDTO(taskEntity);
    }

    @Transactional
    public TaskResponseDTO updateTaskStatus(Long taskId, UpdateTaskStatusDTO updateTaskStatusDTO, User user) {
        Task taskEntity = taskRepository.findById(taskId).orElseThrow(() -> new BadRequestException("Task not found"));
        if (!Objects.equals(taskEntity.getLearningUnit().getRoadmap().getGoal().getUser().getId(), user.getId())) {
            throw new BadRequestException("User does not own this task");
        }
        boolean wasCompleted = taskEntity.getStatus() == TaskStatus.COMPLETED;
        taskEntity.setStatus(updateTaskStatusDTO.status());
        if (!wasCompleted && updateTaskStatusDTO.status() == TaskStatus.COMPLETED) {
            taskEntity.setCompletedAt(LocalDateTime.now());
            Integer duration = (updateTaskStatusDTO.duration() != null) ? updateTaskStatusDTO.duration()
                    : taskEntity.getEstimatedDurationMinutes();

            eventPublisher.publishEvent(new TaskCompletedEvent(
                    taskEntity.getId(),
                    user,
                    taskEntity.getLearningUnit().getRoadmap().getGoal().getId(),
                    taskEntity.getLearningUnit().getId(),
                    taskEntity.getTitle(),
                    duration,
                    LocalDateTime.now()));
        } 
        else if (updateTaskStatusDTO.status() != TaskStatus.COMPLETED) {
            taskEntity.setCompletedAt(null);
        }
        taskRepository.save(taskEntity);
        if (wasCompleted && updateTaskStatusDTO.status() != TaskStatus.COMPLETED) {
            User managedUser = userRepository.findById(user.getId()).orElseThrow(() -> new BadRequestException("User not found"));
            progressLogRepository.deleteByTaskIdAndUserId(taskEntity.getId(), managedUser.getId());
            List<LocalDate> activeDays = progressLogRepository.findDistinctActiveDaysByUserId(managedUser.getId());
            LocalDate latestCompletedAt = activeDays.isEmpty() ? null : activeDays.get(0);
            managedUser.setLastActiveDate(latestCompletedAt);
            long currentStreak = 0;
            LocalDate today = LocalDate.now();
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
        return new TaskResponseDTO(taskEntity);
    }

    public StreakResponseDTO getStreak(User user) {
        Integer streak = user.getCurrentStreak();
        LocalDate lastActiveDate = user.getLastActiveDate();
        LocalDate today = LocalDate.now();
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
        return new TaskResponseDTO(task);
    }

    public boolean deleteTask(Long taskId, User user) {
        Task task = taskRepository.findById(taskId).orElseThrow(() -> new BadRequestException("Task not found"));
        if (!Objects.equals(task.getLearningUnit().getRoadmap().getGoal().getUser().getId(), user.getId())) {
            throw new BadRequestException("User does not own this task");
        }
        taskRepository.delete(task);
        return true;
    }

    public List<MyDayTaskResponseDTO> getAllTasks(User user, Pageable pageable) {
        return taskRepository.findMyDayTasks(user.getId(),
                LocalDateTime.now().withHour(0).withMinute(0).withSecond(0).withNano(0), pageable).stream()
                .map(MyDayTaskResponseDTO::fromTask).toList();
    }
}
