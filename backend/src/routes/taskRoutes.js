import { Router } from 'express';
import {
  createTask,
  deleteTask,
  getTaskById,
  getTaskStats,
  getTasks,
  updateTask,
  updateTaskStatus,
} from '../controllers/taskController.js';
import { addComment, deleteComment, getComments } from '../controllers/commentController.js';

const router = Router();

router.get('/', getTasks);
router.get('/stats', getTaskStats);
router.get('/:id/comments', getComments);
router.post('/:id/comments', addComment);
router.delete('/:id/comments/:commentId', deleteComment);
router.get('/:id', getTaskById);
router.post('/', createTask);
router.put('/:id', updateTask);
router.patch('/:id/status', updateTaskStatus);
router.delete('/:id', deleteTask);

export default router;

