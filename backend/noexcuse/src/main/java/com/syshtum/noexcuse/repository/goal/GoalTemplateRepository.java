package com.syshtum.noexcuse.repository.goal;

import com.syshtum.noexcuse.model.goal.GoalDifficulty;
import com.syshtum.noexcuse.model.goal.GoalDomain;
import com.syshtum.noexcuse.model.goal.GoalTemplate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface GoalTemplateRepository
    extends JpaRepository<GoalTemplate, Long>
{
    List<GoalTemplate> findByDomain(GoalDomain domain);
    List<GoalTemplate> findByDomainAndDifficultyLevel(
        GoalDomain domain,
        GoalDifficulty difficultyLevel
    );
    List<GoalTemplate> findByDomainAndIsActiveTrue(GoalDomain domain);
}
