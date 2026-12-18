-- Data written before the UTC switch was stored in IST (+05:30); convert to UTC.
UPDATE goal_templates SET created_at = created_at - interval '5 hours 30 minutes', updated_at = updated_at - interval '5 hours 30 minutes';
UPDATE goals SET created_at = created_at - interval '5 hours 30 minutes', updated_at = updated_at - interval '5 hours 30 minutes';
UPDATE learning_units SET created_at = created_at - interval '5 hours 30 minutes', updated_at = updated_at - interval '5 hours 30 minutes';
UPDATE progress_logs SET completed_at = completed_at - interval '5 hours 30 minutes';
UPDATE roadmaps SET created_at = created_at - interval '5 hours 30 minutes', updated_at = updated_at - interval '5 hours 30 minutes';
UPDATE tasks SET created_at = created_at - interval '5 hours 30 minutes', updated_at = updated_at - interval '5 hours 30 minutes', completed_at = completed_at - interval '5 hours 30 minutes';
UPDATE users SET created_at = created_at - interval '5 hours 30 minutes', updated_at = updated_at - interval '5 hours 30 minutes', reset_token_expiry = reset_token_expiry - interval '5 hours 30 minutes';
