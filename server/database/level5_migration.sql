USE student_grievance_db;

ALTER TABLE grievances
  ADD COLUMN resolution_remark VARCHAR(2000) NULL AFTER description,
  ADD COLUMN due_at DATETIME NULL AFTER submitted_at;

UPDATE grievances
SET due_at = DATE_ADD(submitted_at, INTERVAL CASE priority
  WHEN 'LOW' THEN 7
  WHEN 'MEDIUM' THEN 5
  WHEN 'HIGH' THEN 3
  WHEN 'URGENT' THEN 1
END DAY)
WHERE due_at IS NULL;
