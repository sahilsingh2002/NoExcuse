package com.syshtum.noexcuse.dto.roadmap;
import java.util.Comparator;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import com.syshtum.noexcuse.model.roadmap.Roadmap;
import com.syshtum.noexcuse.model.roadmap.LearningUnit;


@Getter 
@Setter 
@NoArgsConstructor 
@AllArgsConstructor 
public class RoadmapResponseDTO {

    private Long id;
    private Long goalId;
    private List<LearningUnitResponseDTO> units; 
    
    public RoadmapResponseDTO(Roadmap roadmap){
        this.id = roadmap.getId();
        this.goalId = roadmap.getGoal().getId();
        this.units = roadmap
                    .getLearningUnits()
                    .stream()
                    .sorted(Comparator.comparing(LearningUnit::getOrderIndex))
                    .map(LearningUnitResponseDTO::new)
                    .toList();
    }
}
