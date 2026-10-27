package com.syshtum.noexcuse.repository.roadmap;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.syshtum.noexcuse.model.roadmap.Task;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByLearningUnitIdOrderByOrderIndexAsc(Long learningUnitId);
}
