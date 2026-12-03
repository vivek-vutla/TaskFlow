import pool from '../config/db.js';

async function canAccessTask(taskId, userId) {
  const [rows] = await pool.query('SELECT id FROM tasks WHERE id = ? AND (owner_id = ? OR assignee_id = ?)', [taskId, userId, userId]);
  return rows.length > 0;
}

export async function getComments(req, res, next) {
  try {
    if (!(await canAccessTask(req.params.id, req.user.id))) return res.status(404).json({ message: 'Task not found.' });
    const [rows] = await pool.query(
      `SELECT c.id, c.body, c.created_at, c.updated_at, c.user_id,
              u.name AS user_name, u.email AS user_email, u.avatar_color
       FROM task_comments c JOIN users u ON u.id = c.user_id
       WHERE c.task_id = ? ORDER BY c.created_at ASC`,
      [req.params.id],
    );
    res.json(rows);
  } catch (error) { next(error); }
}

export async function addComment(req, res, next) {
  try {
    const body = req.body.body?.trim();
    if (!body || body.length > 1000) return res.status(400).json({ message: 'Comment must be between 1 and 1000 characters.' });
    if (!(await canAccessTask(req.params.id, req.user.id))) return res.status(404).json({ message: 'Task not found.' });
    const [result] = await pool.query('INSERT INTO task_comments (task_id, user_id, body) VALUES (?, ?, ?)', [req.params.id, req.user.id, body]);
    const [rows] = await pool.query(
      `SELECT c.id, c.body, c.created_at, c.updated_at, c.user_id,
              u.name AS user_name, u.email AS user_email, u.avatar_color
       FROM task_comments c JOIN users u ON u.id = c.user_id WHERE c.id = ?`,
      [result.insertId],
    );
    res.status(201).json(rows[0]);
  } catch (error) { next(error); }
}

export async function deleteComment(req, res, next) {
  try {
    const [result] = await pool.query('DELETE FROM task_comments WHERE id = ? AND task_id = ? AND user_id = ?', [req.params.commentId, req.params.id, req.user.id]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Comment not found.' });
    res.status(204).send();
  } catch (error) { next(error); }
}

