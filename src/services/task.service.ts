import mongoose from 'mongoose';
import { TaskRepository } from '../repositories/task.repository';
import { UserRepository } from '../repositories/user.repository';
import { CreateTaskDtoType, UpdateTaskDtoType, TaskFilterDtoType } from '../dto/task.dto';
import { ITask } from '../models/Task';

/**
 * Service layer for task management
 * Implements business logic for task operations
 */
export class TaskService {
  private taskRepository: TaskRepository;
  private userRepository: UserRepository;

  constructor() {
    this.taskRepository = new TaskRepository();
    this.userRepository = new UserRepository();
  }

  /**
   * Create a new task
   * Validates that the assigned user exists if assignedToId is provided
   * @throws Error if assigned user doesn't exist
   */
  async createTask(
    taskData: CreateTaskDtoType,
    creatorId: string
  ): Promise<ITask> {
    // Validate assigned user exists if assignedToId is provided
    if (taskData.assignedToId) {
      const assignedUser = await this.userRepository.findById(taskData.assignedToId);
      if (!assignedUser) {
        throw new Error('Assigned user not found');
      }
    }

    // Create task with creator ID
    const task = await this.taskRepository.create({
      ...taskData,
      dueDate: new Date(taskData.dueDate),
      creatorId: new mongoose.Types.ObjectId(creatorId),
      assignedToId: taskData.assignedToId
        ? new mongoose.Types.ObjectId(taskData.assignedToId)
        : undefined,
    });

    return task;
  }

  /**
   * Get all tasks with optional filters
   */
  async getAllTasks(filters?: TaskFilterDtoType): Promise<ITask[]> {
    return await this.taskRepository.findAll(filters);
  }

  /**
   * Get a task by ID
   * @throws Error if task not found
   */
  async getTaskById(taskId: string): Promise<ITask> {
    const task = await this.taskRepository.findById(taskId);
    if (!task) {
      throw new Error('Task not found');
    }
    return task;
  }

  /**
   * Get tasks created by a specific user
   */
  async getTasksByCreator(
    creatorId: string,
    filters?: TaskFilterDtoType
  ): Promise<ITask[]> {
    return await this.taskRepository.findByCreatorId(creatorId, filters);
  }

  /**
   * Get tasks assigned to a specific user
   */
  async getTasksByAssignee(
    assignedToId: string,
    filters?: TaskFilterDtoType
  ): Promise<ITask[]> {
    return await this.taskRepository.findByAssignedToId(assignedToId, filters);
  }

  /**
   * Get overdue tasks for a user
   */
  async getOverdueTasks(userId?: string): Promise<ITask[]> {
    return await this.taskRepository.findOverdueTasks(userId);
  }

  /**
   * Update a task
   * Validates permissions and assigned user existence
   * @throws Error if task not found, user unauthorized, or assigned user doesn't exist
   */
  async updateTask(
    taskId: string,
    updateData: UpdateTaskDtoType,
    userId: string
  ): Promise<{ task: ITask; previousAssignee?: string; newAssignee?: string }> {
    // Validate taskId format
    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      throw new Error('Invalid task ID format');
    }

    // Get existing task
    const existingTask = await this.taskRepository.findById(taskId);
    if (!existingTask) {
      throw new Error('Task not found');
    }

    // Extract creator ID - handle both populated (User object) and non-populated (ObjectId) cases
    const taskCreatorId = typeof existingTask.creatorId === 'object' && 'email' in existingTask.creatorId
      ? existingTask.creatorId._id.toString()  // Populated user object
      : existingTask.creatorId.toString();     // Raw ObjectId
    
    // Extract assignee ID if exists - handle both populated and non-populated cases
    const taskAssigneeId = existingTask.assignedToId
      ? (typeof existingTask.assignedToId === 'object' && 'email' in existingTask.assignedToId
          ? existingTask.assignedToId._id.toString()  // Populated user object
          : existingTask.assignedToId.toString())     // Raw ObjectId
      : undefined;
    
    const requestUserId = userId.toString().trim();

    // Check if user is creator or assignee
    const isCreator = taskCreatorId === requestUserId;
    const isAssignee = taskAssigneeId === requestUserId;

    if (!isCreator && !isAssignee) {
      throw new Error('You are not authorized to update this task');
    }

    // Validate assigned user exists if assignedToId is being updated
    if (updateData.assignedToId !== undefined) {
      if (updateData.assignedToId !== null) {
        const assignedUser = await this.userRepository.findById(updateData.assignedToId);
        if (!assignedUser) {
          throw new Error('Assigned user not found');
        }
      }
    }

    // Track assignee changes for notifications
    const previousAssignee = taskAssigneeId;
    const newAssignee = updateData.assignedToId || undefined;

    // Prepare update data
    const processedUpdateData: any = { ...updateData };
    if (updateData.dueDate) {
      processedUpdateData.dueDate = new Date(updateData.dueDate);
    }
    if (updateData.assignedToId !== undefined) {
      processedUpdateData.assignedToId = updateData.assignedToId
        ? new mongoose.Types.ObjectId(updateData.assignedToId)
        : null;
    }

    // Update task
    const task = await this.taskRepository.updateById(taskId, processedUpdateData);
    if (!task) {
      throw new Error('Failed to update task');
    }

    return {
      task,
      previousAssignee,
      newAssignee,
    };
  }

  /**
   * Delete a task
   * Only the creator can delete a task
   * @throws Error if task not found or user unauthorized
   */
  async deleteTask(taskId: string, userId: string): Promise<void> {
    // Validate taskId format
    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      throw new Error('Invalid task ID format');
    }
    
    // Get existing task
    const existingTask = await this.taskRepository.findById(taskId);
    if (!existingTask) {
      throw new Error('Task not found');
    }

    // Extract creator ID - handle both populated (User object) and non-populated (ObjectId) cases
    const taskCreatorId = typeof existingTask.creatorId === 'object' && 'email' in existingTask.creatorId
      ? existingTask.creatorId._id.toString()  // Populated user object
      : existingTask.creatorId.toString();     // Raw ObjectId
    
    const requestUserId = userId.toString().trim();

    // Check if user is the task creator
    if (taskCreatorId !== requestUserId) {
      throw new Error('Only the task creator can delete this task');
    }

    // Delete task
    await this.taskRepository.deleteById(taskId);
  }

  /**
   * Get user dashboard data
   * Returns assigned tasks, created tasks, and overdue tasks
   */
  async getDashboardData(userId: string): Promise<{
    assignedTasks: ITask[];
    createdTasks: ITask[];
    overdueTasks: ITask[];
  }> {
    const [assignedTasks, createdTasks, overdueTasks] = await Promise.all([
      this.taskRepository.findByAssignedToId(userId),
      this.taskRepository.findByCreatorId(userId),
      this.taskRepository.findOverdueTasks(userId),
    ]);

    return {
      assignedTasks,
      createdTasks,
      overdueTasks,
    };
  }
}
