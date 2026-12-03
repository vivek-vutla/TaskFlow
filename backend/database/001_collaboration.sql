USE taskflow;

CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  avatar_color VARCHAR(16) NOT NULL DEFAULT '#6c5ce7',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO users (name, email, password_hash, avatar_color)
VALUES ('Vivek M.', 'vivek@taskflow.local', '$2b$12$N4M0griZUmUwt4IQeW2dnehso7kJ49jKROQPXVLtUfoCTiQY4YnS6', '#6c5ce7');

ALTER TABLE tasks
  ADD COLUMN owner_id INT UNSIGNED NULL AFTER category,
  ADD COLUMN assignee_id INT UNSIGNED NULL AFTER owner_id,
  ADD COLUMN reminder_at DATETIME NULL AFTER deadline;

UPDATE tasks SET owner_id = 1 WHERE owner_id IS NULL;

ALTER TABLE tasks
  MODIFY owner_id INT UNSIGNED NOT NULL,
  ADD INDEX idx_tasks_owner (owner_id),
  ADD INDEX idx_tasks_assignee (assignee_id),
  ADD CONSTRAINT fk_tasks_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
  ADD CONSTRAINT fk_tasks_assignee FOREIGN KEY (assignee_id) REFERENCES users(id) ON DELETE SET NULL;

CREATE TABLE task_comments (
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
