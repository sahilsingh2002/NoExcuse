package com.syshtum.noexcuse.repository.goal;

import com.syshtum.noexcuse.model.goal.Goal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface GoalRepository extends JpaRepository<Goal, Long> {}
