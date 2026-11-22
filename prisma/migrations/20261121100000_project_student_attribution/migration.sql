-- Project creators and members now come from the class profile (student_profiles).
-- The legacy user relations stay nullable so existing rows keep working while
-- the application transitions to student attribution.

ALTER TABLE `projects`
  MODIFY `creator_id` VARCHAR(30) NULL,
  ADD COLUMN `creator_student_id` VARCHAR(30) NULL;

ALTER TABLE `project_members`
  MODIFY `user_id` VARCHAR(30) NULL,
  ADD COLUMN `student_id` VARCHAR(30) NULL;

-- Backfill student attribution by matching the legacy user's full name.
UPDATE `projects` p
JOIN `users` u ON u.id = p.creator_id
SET p.creator_student_id = (
  SELECT sp.id
  FROM `student_profiles` sp
  WHERE sp.name = u.full_name
  ORDER BY sp.sort_order ASC, sp.id ASC
  LIMIT 1
)
WHERE p.creator_student_id IS NULL;

UPDATE `project_members` pm
JOIN `users` u ON u.id = pm.user_id
SET pm.student_id = (
  SELECT sp.id
  FROM `student_profiles` sp
  WHERE sp.name = u.full_name
  ORDER BY sp.sort_order ASC, sp.id ASC
  LIMIT 1
)
WHERE pm.student_id IS NULL;

-- Guard against duplicate member rows introduced by duplicate legacy names.
DELETE pm1 FROM `project_members` pm1
JOIN `project_members` pm2
  ON pm1.project_id = pm2.project_id
 AND pm1.student_id = pm2.student_id
 AND pm1.id > pm2.id
WHERE pm1.student_id IS NOT NULL;

CREATE INDEX `projects_creator_student_id_idx` ON `projects`(`creator_student_id`);
CREATE INDEX `projects_status_creator_student_id_idx` ON `projects`(`status`, `creator_student_id`);
CREATE INDEX `project_members_student_id_idx` ON `project_members`(`student_id`);
CREATE UNIQUE INDEX `project_members_project_id_student_id_key` ON `project_members`(`project_id`, `student_id`);

ALTER TABLE `projects`
  ADD CONSTRAINT `projects_creator_student_id_fkey`
  FOREIGN KEY (`creator_student_id`) REFERENCES `student_profiles`(`id`)
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `project_members`
  ADD CONSTRAINT `project_members_student_id_fkey`
  FOREIGN KEY (`student_id`) REFERENCES `student_profiles`(`id`)
  ON DELETE CASCADE ON UPDATE CASCADE;
