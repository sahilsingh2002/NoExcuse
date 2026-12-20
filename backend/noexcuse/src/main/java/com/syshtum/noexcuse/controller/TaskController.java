package com.syshtum.noexcuse.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.syshtum.noexcuse.dto.roadmap.TaskResponseDTO;
import com.syshtum.noexcuse.dto.roadmap.UpdateTaskRequestDTO;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import com.syshtum.noexcuse.dto.roadmap.TaskRequestDTO;

import jakarta.validation.Valid;

import com.syshtum.noexcuse.dto.goal.UpdateTaskStatusDTO;
import com.syshtum.noexcuse.service.TaskService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import com.syshtum.noexcuse.model.user.User;
import com.syshtum.noexcuse.dto.streaks.StreakResponseDTO;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import java.util.List;
import com.syshtum.noexcuse.dto.roadmap.MyDayTaskResponseDTO;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.dao.DataIntegrityViolationException;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class TaskController {

    private final TaskService taskService;

    @PatchMapping("/tasks/{taskId}/status")
    public ResponseEntity<TaskResponseDTO> updateTaskStatus(@PathVariable Long taskId,
            @Valid @RequestBody UpdateTaskStatusDTO updateTaskStatusDTO, @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(taskService.updateTaskStatus(taskId, updateTaskStatusDTO, user));
    }

    @PostMapping("/learning-units/{unitId}/tasks")
    public ResponseEntity<TaskResponseDTO> createTask(@PathVariable Long unitId,
            @Valid @RequestBody TaskRequestDTO taskRequest, @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(taskService.createTask(unitId, taskRequest, user));
    }

    @PostMapping("/learning-units/{unitId}/review")
    public ResponseEntity<TaskResponseDTO> reviewTask(@PathVariable Long unitId, @AuthenticationPrincipal User user) {
        try {
            return ResponseEntity.ok(taskService.reviewTask(unitId, user));
        } catch (DataIntegrityViolationException e) {
            // Lost the race: unique index rejected our insert, tx is aborted.
            // Retry in a NEW transaction; it now finds the winner's open review.
            return ResponseEntity.ok(taskService.reviewTask(unitId, user));
        }
    }

    @GetMapping("/tasks/streak")
    public ResponseEntity<StreakResponseDTO> getStreak(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(taskService.getStreak(user));
    }

    @PutMapping("/tasks/{taskId}")
    public ResponseEntity<TaskResponseDTO> updateTask(@PathVariable Long taskId,
            @Valid @RequestBody UpdateTaskRequestDTO updateTaskRequestDTO, @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(taskService.updateTask(taskId, updateTaskRequestDTO, user));
    }

    @DeleteMapping("/tasks/{taskId}")
    public ResponseEntity<Void> deleteTask(@PathVariable Long taskId, @AuthenticationPrincipal User user) {
        taskService.deleteTask(taskId, user);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/tasks")
    public ResponseEntity<List<MyDayTaskResponseDTO>> getTasks(@AuthenticationPrincipal User user,
            @PageableDefault(page = 0, size = 10) Pageable pageable) {
        return ResponseEntity.ok(taskService.getAllTasks(user, pageable));
    }
}
