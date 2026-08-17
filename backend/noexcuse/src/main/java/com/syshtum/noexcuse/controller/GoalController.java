package com.syshtum.noexcuse.controller;

import com.syshtum.noexcuse.dto.CreateCustomGoalRequestDTO;
import com.syshtum.noexcuse.dto.CreateGoalFromTemplateRequestDTO;
import com.syshtum.noexcuse.dto.GoalDomainResponseDTO;
import com.syshtum.noexcuse.dto.GoalResponseDTO;
import com.syshtum.noexcuse.service.GoalService;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import com.syshtum.noexcuse.model.user.User;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/goals")
public class GoalController {


    private final GoalService goalService;

    @GetMapping("/domains")
    public ResponseEntity<List<GoalDomainResponseDTO>> getGoalDomains() {
        return ResponseEntity.ok(goalService.getGoalDomains());
    }

    @GetMapping("/{domain}")
    public ResponseEntity<List<?>> getGoalsByDomain(
        @PathVariable String domain
    ) {
        return ResponseEntity.ok(goalService.getGoals(domain));
    }

    @PostMapping("/create")
    public ResponseEntity<GoalResponseDTO> createGoal(@Valid @RequestBody CreateGoalFromTemplateRequestDTO goalRequestDTO, Authentication authentication) {
        User user = (User) authentication.getPrincipal(); // Get the authenticated user
        GoalResponseDTO goal = goalService.createGoalFromTemplate(user, goalRequestDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(goal);
    }

    @PostMapping("/create/custom")
    public ResponseEntity<GoalResponseDTO> createCustomGoal(@Valid @RequestBody CreateCustomGoalRequestDTO goalRequestDTO, Authentication authentication) {
        User user = (User) authentication.getPrincipal(); // Get the authenticated user
       GoalResponseDTO goal = goalService.createCustomGoal(user, goalRequestDTO);
       return ResponseEntity.status(HttpStatus.CREATED).body(goal);
    }

}
