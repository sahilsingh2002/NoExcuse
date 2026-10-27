package com.syshtum.noexcuse.service;

import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;

import com.syshtum.noexcuse.repository.goal.GoalRepository;
import com.syshtum.noexcuse.repository.roadmap.LearningUnitRepository;
import com.syshtum.noexcuse.repository.roadmap.RoadmapRepository;
import com.syshtum.noexcuse.model.roadmap.LearningUnit;
import com.syshtum.noexcuse.model.roadmap.Roadmap;
import com.syshtum.noexcuse.dto.roadmap.RoadmapResponseDTO;
import com.syshtum.noexcuse.model.goal.Goal;
import com.syshtum.noexcuse.model.user.User;
import com.syshtum.noexcuse.dto.roadmap.CreateRoadmapRequestDTO;
import com.syshtum.noexcuse.exception.BadRequestException;
@Service
@RequiredArgsConstructor
public class RoadmapService {

    private final RoadmapRepository roadmapRepository;
    private final LearningUnitRepository learningUnitRepository;
    private final GoalRepository goalRepository;

    public RoadmapResponseDTO createRoadmapForGoal(Long goalId, User user, CreateRoadmapRequestDTO requestDTO) {
        Goal goal = goalRepository.findById(goalId).orElse(null);
        if (goal == null) {
            throw new BadRequestException("Goal not found");
        }
        if (goal.getUser().getId() != user.getId()) {
            throw new BadRequestException("User does not own this goal");
        }
        Roadmap roadmap = new Roadmap();
        roadmap.setGoal(goal);
        roadmapRepository.save(roadmap);

        int index = 0;
        for (CreateRoadmapRequestDTO.LearningUnitInput topic : requestDTO.getTopics()) {

            LearningUnit learningUnit = topic.toLearningUnit();
            roadmap.addLearningUnit(learningUnit);
            learningUnit.setOrderIndex(index++);
            learningUnitRepository.save(learningUnit);
        }
        return new RoadmapResponseDTO(roadmap);
    }

    public RoadmapResponseDTO getRoadmapByGoalId(Long goalId, User user) {
        Goal goal = goalRepository.findById(goalId).orElse(null);
        if (goal == null) {
            throw new BadRequestException("Goal not found");
        }
        if (goal.getUser().getId() != user.getId()) {
            throw new BadRequestException("User does not own this goal");
        } 
        Roadmap roadmap = roadmapRepository.findByGoalId(goalId).orElse(null);
        if (roadmap == null) {
            throw new BadRequestException("Roadmap not found");
        }
        return new RoadmapResponseDTO(roadmap);
    }
    
}
