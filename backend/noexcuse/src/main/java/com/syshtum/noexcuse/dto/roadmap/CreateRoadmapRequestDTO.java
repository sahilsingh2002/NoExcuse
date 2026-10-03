package com.syshtum.noexcuse.dto.roadmap;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.util.List;
import com.syshtum.noexcuse.model.roadmap.LearningUnit;

@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
public class CreateRoadmapRequestDTO {
    private List<LearningUnitInput> topics; // Changed from List<String>
    
    
    
    
    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LearningUnitInput {
        private String title;
        private String description;
        private Double estimatedHours;
        private Integer targetDays;
        
        public LearningUnit toLearningUnit() {
            LearningUnit learningUnit = new LearningUnit();
            learningUnit.setTitle(title);
            learningUnit.setDescription(description);
            learningUnit.setEstimatedHours(estimatedHours);
            learningUnit.setTargetDays(targetDays);
            return learningUnit;
        }
    }

}
