CREATE INDEX ix_goals_user on goals (user_id);
CREATE INDEX ix_learning_units_roadmap on learning_units (roadmap_id, order_index);
CREATE INDEX ix_tasks_learning_unit on tasks (learning_unit_id, status);