CREATE DATABASE IF NOT EXISTS taskflow CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE taskflow;

CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  avatar_color VARCHAR(16) NOT NULL DEFAULT '#6c5ce7',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tasks (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  description TEXT NULL,
  status ENUM('pending', 'in_progress', 'completed') NOT NULL DEFAULT 'pending',
  priority ENUM('low', 'medium', 'high') NOT NULL DEFAULT 'medium',
  deadline DATE NULL,
  reminder_at DATETIME NULL,
  category VARCHAR(60) NOT NULL DEFAULT 'General',
  owner_id INT UNSIGNED NOT NULL,
  assignee_id INT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_tasks_status (status), INDEX idx_tasks_deadline (deadline), INDEX idx_tasks_priority (priority),
  INDEX idx_tasks_owner (owner_id), INDEX idx_tasks_assignee (assignee_id),
  CONSTRAINT fk_tasks_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_tasks_assignee FOREIGN KEY (assignee_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS task_comments (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  task_id INT UNSIGNED NOT NULL,
  user_id INT UNSIGNED NOT NULL,
  body VARCHAR(1000) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_comments_task (task_id),
  CONSTRAINT fk_comments_task FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
  CONSTRAINT fk_comments_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

INSERT IGNORE INTO users (id, name, email, password_hash, avatar_color)
VALUES (1, 'Vivek M.', 'vivek@taskflow.local', '$2b$12$N4M0griZUmUwt4IQeW2dnehso7kJ49jKROQPXVLtUfoCTiQY4YnS6', '#6c5ce7');

INSERT INTO tasks (title, description, status, priority, deadline, category, owner_id, assignee_id) VALUES
  ('Finalize homepage wireframes', 'Review the navigation and dashboard layout before development.', 'in_progress', 'high', DATE_ADD(CURDATE(), INTERVAL 1 DAY), 'Design', 1, 1),
  ('Write onboarding checklist', 'Document the first-run experience for new workspace members.', 'pending', 'medium', DATE_ADD(CURDATE(), INTERVAL 3 DAY), 'Content', 1, 1),
  ('QA mobile breakpoints', 'Test the board, modals and sidebar on common viewport sizes.', 'pending', 'high', DATE_ADD(CURDATE(), INTERVAL 2 DAY), 'Development', 1, 1),
  ('Prepare weekly report', 'Summarize completed work and next week priorities.', 'completed', 'low', CURDATE(), 'Planning', 1, 1),
  ('Create API error states', 'Add friendly loading and connection feedback to task actions.', 'completed', 'medium', DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'Development', 1, 1);
