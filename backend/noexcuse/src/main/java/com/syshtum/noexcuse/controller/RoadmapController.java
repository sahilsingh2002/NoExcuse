package com.syshtum.noexcuse.controller;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import com.syshtum.noexcuse.dto.roadmap.RoadmapResponseDTO;
import com.syshtum.noexcuse.dto.roadmap.CreateRoadmapRequestDTO;
import com.syshtum.noexcuse.model.user.User;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import com.syshtum.noexcuse.service.RoadmapService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import lombok.RequiredArgsConstructor;

@RestController 
@RequestMapping("/api/goals/{goalId}/roadmap")
@RequiredArgsConstructor 
public class RoadmapController {

    private final RoadmapService roadmapService;

    
    @PostMapping("")
    public ResponseEntity<RoadmapResponseDTO> createRoadmapForGoal(@PathVariable Long goalId, @AuthenticationPrincipal User currentUser, @Valid @RequestBody CreateRoadmapRequestDTO roadmapRequestDTO ){
        RoadmapResponseDTO roadmap = roadmapService.createRoadmapForGoal(goalId, currentUser, roadmapRequestDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(roadmap);
    }

    @GetMapping("")
    public ResponseEntity<RoadmapResponseDTO> getRoadmapByGoalId(@PathVariable Long goalId, @AuthenticationPrincipal User currentUser ){
        RoadmapResponseDTO roadmap = roadmapService.getRoadmapByGoalId(goalId, currentUser);
        return ResponseEntity.status(HttpStatus.OK).body(roadmap);
    }
}
