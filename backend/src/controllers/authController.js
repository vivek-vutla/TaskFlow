import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const avatarColors = ['#6c5ce7', '#168c70', '#397ec8', '#d26f45', '#c14973', '#7a67d8'];

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, avatar_color: user.avatar_color, created_at: user.created_at };
}

function signToken(user) {
  return jwt.sign({ id: user.id, name: user.name, email: user.email }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
}

export async function register(req, res, next) {
  try {
    const name = req.body.name?.trim();
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password || '';
    if (!name || name.length < 2 || name.length > 80) return res.status(400).json({ message: 'Name must be between 2 and 80 characters.' });
    if (!emailPattern.test(email || '')) return res.status(400).json({ message: 'Enter a valid email address.' });
    if (password.length < 8) return res.status(400).json({ message: 'Password must contain at least 8 characters.' });

    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length) return res.status(409).json({ message: 'An account with this email already exists.' });

    const passwordHash = await bcrypt.hash(password, 12);
    const avatarColor = avatarColors[Math.floor(Math.random() * avatarColors.length)];
    const [result] = await pool.query('INSERT INTO users (name, email, password_hash, avatar_color) VALUES (?, ?, ?, ?)', [name, email, passwordHash, avatarColor]);
    const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [result.insertId]);
    res.status(201).json({ token: signToken(rows[0]), user: publicUser(rows[0]) });
  } catch (error) { next(error); }
}

export async function login(req, res, next) {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password || '';
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    const user = rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) return res.status(401).json({ message: 'Email or password is incorrect.' });
    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (error) { next(error); }
}

export async function getMe(req, res, next) {
  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [req.user.id]);
    if (!rows.length) return res.status(404).json({ message: 'User not found.' });
    res.json(publicUser(rows[0]));
  } catch (error) { next(error); }
}

export async function getUsers(_req, res, next) {
  try {
    const [rows] = await pool.query('SELECT id, name, email, avatar_color FROM users ORDER BY name ASC');
    res.json(rows);
  } catch (error) { next(error); }
}

