import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { TaskService } from '../services/task.service';
import { CreateTaskDtoType, UpdateTaskDtoType, TaskFilterDtoType } from '../dto/task.dto';

/**
 * Controller for task management
 * Handles HTTP requests and responses for task operations
 */
export class TaskController {
  private taskService: TaskService;

  constructor() {
    this.taskService = new TaskService();
  }

  /**
   * Create a new task
   */
  createTask = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.userId!;
      const taskData: CreateTaskDtoType = req.body;

      const task = await this.taskService.createTask(taskData, userId);

      res.status(201).json({
        success: true,
        message: 'Task created successfully',
        data: { task },
      });
    } catch (error) {
      res.status(400);
      next(error);
    }
  };

  /**
   * Get all tasks with optional filters
   */
  getAllTasks = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const filters: TaskFilterDtoType = req.query;

      const tasks = await this.taskService.getAllTasks(filters);

      res.status(200).json({
        success: true,
        data: { tasks },
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get a single task by ID
   */
  getTaskById = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      const task = await this.taskService.getTaskById(id);

      res.status(200).json({
        success: true,
        data: { task },
      });
    } catch (error) {
      res.status(404);
      next(error);
    }
  };

  /**
   * Get tasks created by the current user
   */
  getMyCreatedTasks = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = req.userId!;
      const filters: TaskFilterDtoType = req.query;

      const tasks = await this.taskService.getTasksByCreator(userId, filters);

      res.status(200).json({
        success: true,
        data: { tasks },
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get tasks assigned to the current user
   */
  getMyAssignedTasks = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = req.userId!;
      const filters: TaskFilterDtoType = req.query;

      const tasks = await this.taskService.getTasksByAssignee(userId, filters);

      res.status(200).json({
        success: true,
        data: { tasks },
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get overdue tasks for the current user
   */
  getOverdueTasks = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = req.userId!;

      const tasks = await this.taskService.getOverdueTasks(userId);

      res.status(200).json({
        success: true,
        data: { tasks },
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get dashboard data
   */
  getDashboard = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.userId!;

      const dashboardData = await this.taskService.getDashboardData(userId);

      res.status(200).json({
        success: true,
        data: dashboardData,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Update a task
   */
  updateTask = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.userId!;
      const { id } = req.params;
      const updateData: UpdateTaskDtoType = req.body;

      const result = await this.taskService.updateTask(id, updateData, userId);

      res.status(200).json({
        success: true,
        message: 'Task updated successfully',
        data: { 
          task: result.task,
          assignmentChanged: result.newAssignee !== result.previousAssignee,
          newAssignee: result.newAssignee,
        },
      });
    } catch (error) {
      console.error('❌ Update task controller error:', error);
      // Set appropriate status code based on error message
      if (error instanceof Error) {
        if (error.message === 'Task not found') {
          res.status(404);
        } else if (error.message.includes('not authorized')) {
          res.status(403);
        } else if (error.message === 'Assigned user not found') {
          res.status(404);
        } else {
          res.status(400);
        }
      }
      next(error);
    }
  };

  /**
   * Delete a task
   */
  deleteTask = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.userId!;
      const { id } = req.params;

      await this.taskService.deleteTask(id, userId);

      res.status(200).json({
        success: true,
        message: 'Task deleted successfully',
      });
    } catch (error) {
      console.error('❌ Delete task controller error:', error);
      // Set appropriate status code based on error message
      if (error instanceof Error) {
        if (error.message === 'Task not found') {
          res.status(404);
        } else if (error.message.includes('Only the task creator')) {
          res.status(403);
        } else {
          res.status(400);
        }
      }
      next(error);
    }
  };
}
