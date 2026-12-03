import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import helmet from 'helmet';
import taskRoutes from './routes/taskRoutes.js';
import authRoutes from './routes/authRoutes.js';
import { getUsers } from './controllers/authController.js';
import { authenticate } from './middleware/auth.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

dotenv.config();

const app = express();
const port = Number(process.env.PORT) || 5000;

app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'TaskFlow API' });
});

app.use('/api/auth', authRoutes);
app.get('/api/users', authenticate, getUsers);
app.use('/api/tasks', authenticate, taskRoutes);
app.use(notFound);
app.use(errorHandler);

app.listen(port, () => {
  console.log(`TaskFlow API running at http://localhost:${port}`);
});

