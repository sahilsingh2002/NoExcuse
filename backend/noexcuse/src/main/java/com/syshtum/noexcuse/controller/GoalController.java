package com.syshtum.noexcuse.controller;

import com.syshtum.noexcuse.dto.goal.CreateCustomGoalRequestDTO;
import com.syshtum.noexcuse.dto.goal.CreateGoalFromTemplateRequestDTO;
import com.syshtum.noexcuse.dto.goal.GoalDomainResponseDTO;
import com.syshtum.noexcuse.dto.goal.GoalResponseDTO;
import com.syshtum.noexcuse.service.GoalService;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import com.syshtum.noexcuse.model.user.User;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/goals")
public class GoalController {


    private final GoalService goalService;
    // @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    // @PreAuthorize("permitAll()")
    @GetMapping("/domains")
    public ResponseEntity<List<GoalDomainResponseDTO>> getGoalDomains() {
        return ResponseEntity.ok(goalService.getGoalDomains());
    }
    
    @GetMapping("/{domain:[a-zA-Z_]+}")
    public ResponseEntity<List<?>> getGoalsByDomain(
        @PathVariable String domain
    ) {
        System.out.println("INSIDE CONTROLLER");
        return ResponseEntity.ok(goalService.getGoals(domain));
    }

        @PostMapping("/create")
        public ResponseEntity<GoalResponseDTO> createGoal(@Valid @RequestBody CreateGoalFromTemplateRequestDTO goalRequestDTO, @AuthenticationPrincipal User user) {
            GoalResponseDTO goal = goalService.createGoalFromTemplate(user, goalRequestDTO);
            return ResponseEntity.status(HttpStatus.CREATED).body(goal);
        }

    @PostMapping("/create/custom")
    public ResponseEntity<GoalResponseDTO> createCustomGoal(@Valid @RequestBody CreateCustomGoalRequestDTO goalRequestDTO, @AuthenticationPrincipal User user) {
       GoalResponseDTO goal = goalService.createCustomGoal(user, goalRequestDTO);
       return ResponseEntity.status(HttpStatus.CREATED).body(goal);
    }

    @GetMapping("/{goalId:[0-9]+}")
    public ResponseEntity<GoalResponseDTO> getGoalById(@PathVariable Long goalId) {
        return ResponseEntity.ok(goalService.getGoalById(goalId));
    }

    @GetMapping({"", "/"})
    public ResponseEntity<List<GoalResponseDTO>> getUserGoals(@AuthenticationPrincipal User user) {
        List<GoalResponseDTO> userGoals = goalService.getUserGoals(user);
        return ResponseEntity.ok(userGoals);
    }
}
