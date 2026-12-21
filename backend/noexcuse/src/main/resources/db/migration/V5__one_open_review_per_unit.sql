CREATE UNIQUE INDEX ux_tasks_open_review_per_unit
ON tasks (learning_unit_id)
WHERE task_type = 'REVIEW' AND status IN ('TODO', 'IN_PROGRESS');