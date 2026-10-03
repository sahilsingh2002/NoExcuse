package com.syshtum.noexcuse.dto.roadmap;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import com.syshtum.noexcuse.model.roadmap.LearningUnit;


@Getter 
@Setter 
@NoArgsConstructor 
@AllArgsConstructor 
public class LearningUnitResponseDTO {
    private Long id;
    private String title;
    private String description;
    private Integer orderIndex;
    private Boolean isCompleted; 

    public LearningUnitResponseDTO(LearningUnit unit) {
        this.id = unit.getId();
        this.title = unit.getTitle();
        this.description = unit.getDescription();
        this.orderIndex = unit.getOrderIndex();
        this.isCompleted = unit.getIsCompleted();
    }
}
