package com.syshtum.noexcuse.service;

import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;
import com.syshtum.noexcuse.dto.roadmap.TaskResponseDTO;
import com.syshtum.noexcuse.dto.roadmap.TaskRequestDTO;
import com.syshtum.noexcuse.repository.roadmap.TaskRepository;
import com.syshtum.noexcuse.repository.roadmap.LearningUnitRepository;
import com.syshtum.noexcuse.model.roadmap.LearningUnit;
import com.syshtum.noexcuse.exception.BadRequestException;
import com.syshtum.noexcuse.model.roadmap.Task;
import com.syshtum.noexcuse.dto.goal.UpdateTaskStatusDTO;
import com.syshtum.noexcuse.model.user.User;

@Service 
@RequiredArgsConstructor
public class TaskService {
    private final TaskRepository taskRepository;
    private final LearningUnitRepository learningUnitRepository;
    public TaskResponseDTO createTask(Long unitId, TaskRequestDTO taskRequest, User user) {
        LearningUnit learningUnit = learningUnitRepository.findById(unitId)
        .orElseThrow(() -> new BadRequestException("Learning unit not found"));
        if (learningUnit.getRoadmap().getGoal().getUser().getId() != user.getId()) {
            throw new BadRequestException("User does not own this learning unit");
        }
        Task taskEntity = taskRequest.toTask(learningUnit.getTasks().size());
        learningUnit.addTask(taskEntity);
        taskRepository.save(taskEntity);
        return new TaskResponseDTO(taskEntity);
    }
    public TaskResponseDTO updateTaskStatus(Long taskId, UpdateTaskStatusDTO updateTaskStatusDTO, User user) {
        Task taskEntity = taskRepository.findById(taskId).orElseThrow(() -> new BadRequestException("Task not found"));
        if (taskEntity.getLearningUnit().getRoadmap().getGoal().getUser().getId() != user.getId()) {
            throw new BadRequestException("User does not own this task");
        }
        taskEntity.setStatus(updateTaskStatusDTO.status());
        taskRepository.save(taskEntity);
        return new TaskResponseDTO(taskEntity);
    }
}
