package com.syshtum.noexcuse.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import com.syshtum.noexcuse.model.user.User;
import lombok.RequiredArgsConstructor;
import java.util.List;
import com.syshtum.noexcuse.dto.activity.ActivityHistoryResponseDTO;
import com.syshtum.noexcuse.service.ActivityService;
import com.syshtum.noexcuse.dto.activity.TopicMasteryResponseDTO;
@RestController
@RequestMapping("/api/activity")
@RequiredArgsConstructor
public class ActivityController {
    private final ActivityService activityService;
    @GetMapping("/history")
    public ResponseEntity<List<ActivityHistoryResponseDTO>> getHistory(@RequestParam(required = false, defaultValue = "30") Integer days, @AuthenticationPrincipal User user){
        return ResponseEntity.ok(activityService.getHistory(days, user));
    }
    @GetMapping("/velocity")
    public ResponseEntity<Double> getVelocity(@AuthenticationPrincipal User user){
        return ResponseEntity.ok(activityService.getVelocityAggregate(user));
    }
    @GetMapping("/topics")
    public ResponseEntity<List<TopicMasteryResponseDTO>> getTopic(@RequestParam(required = false) Long goalId, @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(activityService.getTopicMastery(goalId, user));
    }
    
    
}
