import { Router } from 'express';
import { TaskController } from '../controllers/task.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate, validateQuery } from '../middleware/validation.middleware';
import { CreateTaskDto, UpdateTaskDto, TaskFilterDto } from '../dto/task.dto';

const router = Router();
const taskController = new TaskController();

/**
 * Task routes (all require authentication)
 */

// Dashboard
router.get('/dashboard', authenticate, taskController.getDashboard);

// Task CRUD operations
router.post('/', authenticate, validate(CreateTaskDto), taskController.createTask);
router.get('/', authenticate, validateQuery(TaskFilterDto), taskController.getAllTasks);
router.get('/created', authenticate, validateQuery(TaskFilterDto), taskController.getMyCreatedTasks);
router.get('/assigned', authenticate, validateQuery(TaskFilterDto), taskController.getMyAssignedTasks);
router.get('/overdue', authenticate, taskController.getOverdueTasks);
router.get('/:id', authenticate, taskController.getTaskById);
router.put('/:id', authenticate, validate(UpdateTaskDto), taskController.updateTask);
router.delete('/:id', authenticate, taskController.deleteTask);

export default router;
