package com.syshtum.noexcuse.repository.roadmap;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.syshtum.noexcuse.model.roadmap.LearningUnit;


@Repository
public interface LearningUnitRepository extends JpaRepository<LearningUnit, Long>{
    List<LearningUnit> findByRoadmapIdOrderByOrderIndexAsc(Long roadmapId);
    
}
