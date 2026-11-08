package com.syshtum.noexcuse.dto.roadmap;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.util.Comparator;
import com.syshtum.noexcuse.model.roadmap.LearningUnit;
import com.syshtum.noexcuse.model.roadmap.Task;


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
    private List<TaskResponseDTO> tasks;

    public LearningUnitResponseDTO(LearningUnit unit) {
        this.id = unit.getId();
        this.title = unit.getTitle();
        this.description = unit.getDescription();
        this.orderIndex = unit.getOrderIndex();
        this.isCompleted = unit.getIsCompleted();
        this.tasks = unit.getTasks() != null ? unit.getTasks().stream().sorted(Comparator.comparing(Task::getOrderIndex)).map(TaskResponseDTO::new).toList() : List.of();
    }
}
