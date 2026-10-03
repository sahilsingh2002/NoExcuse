package com.syshtum.noexcuse.repository.roadmap;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.syshtum.noexcuse.model.roadmap.Roadmap;

@Repository 
public interface RoadmapRepository extends JpaRepository<Roadmap, Long>{
    Optional<Roadmap> findByGoalId(Long goalId);
}
