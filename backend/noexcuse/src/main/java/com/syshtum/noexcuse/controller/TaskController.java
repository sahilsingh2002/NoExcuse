package com.syshtum.noexcuse.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.syshtum.noexcuse.dto.roadmap.TaskResponseDTO;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import com.syshtum.noexcuse.dto.roadmap.TaskRequestDTO;

import jakarta.validation.Valid;

import com.syshtum.noexcuse.dto.goal.UpdateTaskStatusDTO;
import com.syshtum.noexcuse.service.TaskService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import com.syshtum.noexcuse.model.user.User;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class TaskController {

    private final TaskService taskService;


    @PatchMapping("/tasks/{taskId}/status")
    public ResponseEntity<TaskResponseDTO> updateTaskStatus(@PathVariable Long taskId, @Valid @RequestBody UpdateTaskStatusDTO updateTaskStatusDTO, @AuthenticationPrincipal User user){
        return ResponseEntity.ok(taskService.updateTaskStatus(taskId, updateTaskStatusDTO, user));
    }

    @PostMapping("/learning-units/{unitId}/tasks")
    public ResponseEntity<TaskResponseDTO> createTask(@PathVariable Long unitId, @Valid @RequestBody TaskRequestDTO taskRequest,@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(taskService.createTask(unitId, taskRequest, user));
    }
    
}
