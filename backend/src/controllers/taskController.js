import pool from '../config/db.js';

const allowedStatuses = ['pending', 'in_progress', 'completed'];
const allowedPriorities = ['low', 'medium', 'high'];

function normalizeTask(body) {
  return {
    title: body.title?.trim(),
    description: body.description?.trim() || null,
    status: body.status || 'pending',
    priority: body.priority || 'medium',
    deadline: body.deadline || null,
    category: body.category?.trim() || 'General',
  };
}

function validateTask(task) {
  const errors = [];
  if (!task.title) errors.push('Title is required.');
  if (task.title?.length > 150) errors.push('Title must be 150 characters or fewer.');
  if (!allowedStatuses.includes(task.status)) errors.push('Invalid status.');
  if (!allowedPriorities.includes(task.priority)) errors.push('Invalid priority.');
  if (task.deadline && !/^\d{4}-\d{2}-\d{2}$/.test(task.deadline)) {
    errors.push('Deadline must use YYYY-MM-DD format.');
  }
  return errors;
}

export async function getTasks(req, res, next) {
  try {
    const { status, priority, search } = req.query;
    const conditions = [];
    const values = [];

    if (status && status !== 'all') {
      if (!allowedStatuses.includes(status)) return res.status(400).json({ message: 'Invalid status filter.' });
      conditions.push('status = ?');
      values.push(status);
    }

    if (priority && priority !== 'all') {
      if (!allowedPriorities.includes(priority)) return res.status(400).json({ message: 'Invalid priority filter.' });
      conditions.push('priority = ?');
      values.push(priority);
    }

    if (search?.trim()) {
      conditions.push('(title LIKE ? OR description LIKE ? OR category LIKE ?)');
      const term = `%${search.trim()}%`;
      values.push(term, term, term);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const [rows] = await pool.query(
      `SELECT * FROM tasks ${where} ORDER BY FIELD(status, 'in_progress', 'pending', 'completed'), deadline IS NULL, deadline ASC, created_at DESC`,
      values,
    );
    res.json(rows);
  } catch (error) {
    next(error);
  }
}

export async function getTaskById(req, res, next) {
  try {
    const [rows] = await pool.query('SELECT * FROM tasks WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Task not found.' });
    res.json(rows[0]);
  } catch (error) {
    next(error);
  }
}

export async function getTaskStats(_req, res, next) {
  try {
    const [rows] = await pool.query(`
      SELECT
        COUNT(*) AS total,
        SUM(status = 'pending') AS pending,
        SUM(status = 'in_progress') AS in_progress,
        SUM(status = 'completed') AS completed,
        SUM(status != 'completed' AND deadline < CURDATE()) AS overdue
      FROM tasks
    `);
    res.json(rows[0]);
  } catch (error) {
    next(error);
  }
}

export async function createTask(req, res, next) {
  try {
    const task = normalizeTask(req.body);
    const errors = validateTask(task);
    if (errors.length) return res.status(400).json({ message: errors.join(' ') });

    const [result] = await pool.query(
      `INSERT INTO tasks (title, description, status, priority, deadline, category)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [task.title, task.description, task.status, task.priority, task.deadline, task.category],
    );
    const [rows] = await pool.query('SELECT * FROM tasks WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (error) {
    next(error);
  }
}

export async function updateTask(req, res, next) {
  try {
    const task = normalizeTask(req.body);
    const errors = validateTask(task);
    if (errors.length) return res.status(400).json({ message: errors.join(' ') });

    const [result] = await pool.query(
      `UPDATE tasks
       SET title = ?, description = ?, status = ?, priority = ?, deadline = ?, category = ?
       WHERE id = ?`,
      [task.title, task.description, task.status, task.priority, task.deadline, task.category, req.params.id],
    );
    if (!result.affectedRows) return res.status(404).json({ message: 'Task not found.' });
    const [rows] = await pool.query('SELECT * FROM tasks WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (error) {
    next(error);
  }
}

export async function updateTaskStatus(req, res, next) {
  try {
    const { status } = req.body;
    if (!allowedStatuses.includes(status)) return res.status(400).json({ message: 'Invalid status.' });

    const [result] = await pool.query('UPDATE tasks SET status = ? WHERE id = ?', [status, req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Task not found.' });
    const [rows] = await pool.query('SELECT * FROM tasks WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (error) {
    next(error);
  }
}

export async function deleteTask(req, res, next) {
  try {
    const [result] = await pool.query('DELETE FROM tasks WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Task not found.' });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

