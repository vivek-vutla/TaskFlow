import pool from '../config/db.js';

const allowedStatuses = ['pending', 'in_progress', 'completed'];
const allowedPriorities = ['low', 'medium', 'high'];
const taskSelect = `
  SELECT t.*, owner.name AS owner_name, owner.email AS owner_email, owner.avatar_color AS owner_avatar_color,
         assignee.name AS assignee_name, assignee.email AS assignee_email, assignee.avatar_color AS assignee_avatar_color,
         (SELECT COUNT(*) FROM task_comments c WHERE c.task_id = t.id) AS comment_count
  FROM tasks t
  JOIN users owner ON owner.id = t.owner_id
  LEFT JOIN users assignee ON assignee.id = t.assignee_id
`;

function normalizeTask(body) {
  return {
    title: body.title?.trim(),
    description: body.description?.trim() || null,
    status: body.status || 'pending',
    priority: body.priority || 'medium',
    deadline: body.deadline || null,
    category: body.category?.trim() || 'General',
    assignee_id: body.assignee_id ? Number(body.assignee_id) : null,
    reminder_at: body.reminder_at || null,
  };
}

function validateTask(task) {
  const errors = [];
  if (!task.title) errors.push('Title is required.');
  if (task.title?.length > 150) errors.push('Title must be 150 characters or fewer.');
  if (!allowedStatuses.includes(task.status)) errors.push('Invalid status.');
  if (!allowedPriorities.includes(task.priority)) errors.push('Invalid priority.');
  if (task.deadline && !/^\d{4}-\d{2}-\d{2}$/.test(task.deadline)) errors.push('Deadline must use YYYY-MM-DD format.');
  if (task.reminder_at && Number.isNaN(new Date(task.reminder_at).getTime())) errors.push('Invalid reminder date.');
  return errors;
}

export async function getTasks(req, res, next) {
  try {
    const { status, priority, search } = req.query;
    const conditions = ['(t.owner_id = ? OR t.assignee_id = ?)'];
    const values = [req.user.id, req.user.id];

    if (status && status !== 'all') {
      if (!allowedStatuses.includes(status)) return res.status(400).json({ message: 'Invalid status filter.' });
      conditions.push('t.status = ?');
      values.push(status);
    }
    if (priority && priority !== 'all') {
      if (!allowedPriorities.includes(priority)) return res.status(400).json({ message: 'Invalid priority filter.' });
      conditions.push('t.priority = ?');
      values.push(priority);
    }
    if (search?.trim()) {
      conditions.push('(t.title LIKE ? OR t.description LIKE ? OR t.category LIKE ?)');
      const term = `%${search.trim()}%`;
      values.push(term, term, term);
    }

    const [rows] = await pool.query(
      `${taskSelect} WHERE ${conditions.join(' AND ')}
       ORDER BY FIELD(t.status, 'in_progress', 'pending', 'completed'), t.deadline IS NULL, t.deadline ASC, t.created_at DESC`,
      values,
    );
    res.json(rows);
  } catch (error) { next(error); }
}

export async function getTaskById(req, res, next) {
  try {
    const [rows] = await pool.query(`${taskSelect} WHERE t.id = ? AND (t.owner_id = ? OR t.assignee_id = ?)`, [req.params.id, req.user.id, req.user.id]);
    if (!rows.length) return res.status(404).json({ message: 'Task not found.' });
    res.json(rows[0]);
  } catch (error) { next(error); }
}

export async function getTaskStats(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT COUNT(*) AS total,
              SUM(status = 'pending') AS pending,
              SUM(status = 'in_progress') AS in_progress,
              SUM(status = 'completed') AS completed,
              SUM(status != 'completed' AND deadline < CURDATE()) AS overdue
       FROM tasks WHERE owner_id = ? OR assignee_id = ?`,
      [req.user.id, req.user.id],
    );
    res.json(rows[0]);
  } catch (error) { next(error); }
}

export async function createTask(req, res, next) {
  try {
    const task = normalizeTask(req.body);
    const errors = validateTask(task);
    if (errors.length) return res.status(400).json({ message: errors.join(' ') });
    const [result] = await pool.query(
      `INSERT INTO tasks (title, description, status, priority, deadline, reminder_at, category, owner_id, assignee_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [task.title, task.description, task.status, task.priority, task.deadline, task.reminder_at, task.category, req.user.id, task.assignee_id],
    );
    const [rows] = await pool.query(`${taskSelect} WHERE t.id = ?`, [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (error) { next(error); }
}

export async function updateTask(req, res, next) {
  try {
    const task = normalizeTask(req.body);
    const errors = validateTask(task);
    if (errors.length) return res.status(400).json({ message: errors.join(' ') });
    const [result] = await pool.query(
      `UPDATE tasks SET title = ?, description = ?, status = ?, priority = ?, deadline = ?, reminder_at = ?, category = ?, assignee_id = ?
       WHERE id = ? AND owner_id = ?`,
      [task.title, task.description, task.status, task.priority, task.deadline, task.reminder_at, task.category, task.assignee_id, req.params.id, req.user.id],
    );
    if (!result.affectedRows) return res.status(403).json({ message: 'Only the task owner can edit task details.' });
    const [rows] = await pool.query(`${taskSelect} WHERE t.id = ?`, [req.params.id]);
    res.json(rows[0]);
  } catch (error) { next(error); }
}

export async function updateTaskStatus(req, res, next) {
  try {
    const { status } = req.body;
    if (!allowedStatuses.includes(status)) return res.status(400).json({ message: 'Invalid status.' });
    const [result] = await pool.query(
      'UPDATE tasks SET status = ? WHERE id = ? AND (owner_id = ? OR assignee_id = ?)',
      [status, req.params.id, req.user.id, req.user.id],
    );
    if (!result.affectedRows) return res.status(404).json({ message: 'Task not found.' });
    const [rows] = await pool.query(`${taskSelect} WHERE t.id = ?`, [req.params.id]);
    res.json(rows[0]);
  } catch (error) { next(error); }
}

export async function deleteTask(req, res, next) {
  try {
    const [result] = await pool.query('DELETE FROM tasks WHERE id = ? AND owner_id = ?', [req.params.id, req.user.id]);
    if (!result.affectedRows) return res.status(403).json({ message: 'Only the task owner can delete this task.' });
    res.status(204).send();
  } catch (error) { next(error); }
}
