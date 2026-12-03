CREATE DATABASE IF NOT EXISTS taskflow
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE taskflow;

CREATE TABLE IF NOT EXISTS tasks (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  description TEXT NULL,
  status ENUM('pending', 'in_progress', 'completed') NOT NULL DEFAULT 'pending',
  priority ENUM('low', 'medium', 'high') NOT NULL DEFAULT 'medium',
  deadline DATE NULL,
  category VARCHAR(60) NOT NULL DEFAULT 'General',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_tasks_status (status),
  INDEX idx_tasks_deadline (deadline),
  INDEX idx_tasks_priority (priority)
);

INSERT INTO tasks (title, description, status, priority, deadline, category) VALUES
  ('Finalize homepage wireframes', 'Review the navigation and dashboard layout before development.', 'in_progress', 'high', DATE_ADD(CURDATE(), INTERVAL 1 DAY), 'Design'),
  ('Write onboarding checklist', 'Document the first-run experience for new workspace members.', 'pending', 'medium', DATE_ADD(CURDATE(), INTERVAL 3 DAY), 'Content'),
  ('QA mobile breakpoints', 'Test the board, modals and sidebar on common viewport sizes.', 'pending', 'high', DATE_ADD(CURDATE(), INTERVAL 2 DAY), 'Development'),
  ('Prepare weekly report', 'Summarize completed work and next week priorities.', 'completed', 'low', CURDATE(), 'Planning'),
  ('Create API error states', 'Add friendly loading and connection feedback to task actions.', 'completed', 'medium', DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'Development');

