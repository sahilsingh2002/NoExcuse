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

@Service
@RequiredArgsConstructor
public class TaskService {
    private final TaskRepository taskRepository;
    private final LearningUnitRepository learningUnitRepository;
    private final ApplicationEventPublisher eventPublisher;
    private final ProgressLogRepository progressLogRepository;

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
        taskEntity.setStatus(updateTaskStatusDTO.status());
        if (updateTaskStatusDTO.status() == TaskStatus.COMPLETED) {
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
        } else
            taskEntity.setCompletedAt(null);
        taskRepository.save(taskEntity);
        if (updateTaskStatusDTO.status() != TaskStatus.COMPLETED) {
            progressLogRepository.deleteByTaskIdAndUserId(taskEntity.getId(), user.getId());
        }
        return new TaskResponseDTO(taskEntity);
    }

    public StreakResponseDTO getStreak(User user) {
        List<LocalDate> dates = taskRepository.findCompletedDatesByUserId(user.getId());
        if (dates.isEmpty())
            return new StreakResponseDTO(0);
        LocalDate today = LocalDate.now();
        LocalDate latest = dates.get(0);
        if (!latest.equals(today) && !latest.equals(today.minusDays(1)))
            return new StreakResponseDTO(0);
        int streak = 1;
        for (int i = 0; i < dates.size() - 1; i++) {
            LocalDate curr = dates.get(i);
            LocalDate prev = dates.get(i + 1);
            if (!curr.minusDays(1).equals(prev))
                break;
            streak++;
        }
        return new StreakResponseDTO(streak);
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
