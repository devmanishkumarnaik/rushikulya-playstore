import mongoose from 'mongoose';
import { Task, ITask, TaskStatus, TaskPriority } from '../models/Task';
import { TaskFilterDtoType } from '../dto/task.dto';

/**
 * Repository layer for Task data access
 * Handles all database operations related to tasks
 */
export class TaskRepository {
  /**
   * Create a new task
   */
  async create(taskData: Partial<ITask>): Promise<ITask> {
    const task = new Task(taskData);
    return await task.save();
  }

  /**
   * Find a task by ID with populated references
   */
  async findById(id: string | mongoose.Types.ObjectId): Promise<ITask | null> {
    return await Task.findById(id)
      .populate('creatorId', 'name email')
      .populate('assignedToId', 'name email');
  }

  /**
   * Find all tasks with optional filters
   */
  async findAll(filters?: TaskFilterDtoType): Promise<ITask[]> {
    const query: any = {};

    if (filters?.status) {
      query.status = filters.status;
    }

    if (filters?.priority) {
      query.priority = filters.priority;
    }

    let queryBuilder = Task.find(query)
      .populate('creatorId', 'name email')
      .populate('assignedToId', 'name email');

    // Apply sorting
    if (filters?.sortBy) {
      const sortOrder = filters.sortOrder === 'desc' ? -1 : 1;
      queryBuilder = queryBuilder.sort({ [filters.sortBy]: sortOrder });
    } else {
      queryBuilder = queryBuilder.sort({ createdAt: -1 });
    }

    return await queryBuilder;
  }

  /**
   * Find tasks by creator ID
   */
  async findByCreatorId(
    creatorId: string | mongoose.Types.ObjectId,
    filters?: TaskFilterDtoType
  ): Promise<ITask[]> {
    const query: any = { creatorId };

    if (filters?.status) {
      query.status = filters.status;
    }

    if (filters?.priority) {
      query.priority = filters.priority;
    }

    let queryBuilder = Task.find(query)
      .populate('creatorId', 'name email')
      .populate('assignedToId', 'name email');

    if (filters?.sortBy) {
      const sortOrder = filters.sortOrder === 'desc' ? -1 : 1;
      queryBuilder = queryBuilder.sort({ [filters.sortBy]: sortOrder });
    } else {
      queryBuilder = queryBuilder.sort({ createdAt: -1 });
    }

    return await queryBuilder;
  }

  /**
   * Find tasks assigned to a specific user
   */
  async findByAssignedToId(
    assignedToId: string | mongoose.Types.ObjectId,
    filters?: TaskFilterDtoType
  ): Promise<ITask[]> {
    const query: any = { assignedToId };

    if (filters?.status) {
      query.status = filters.status;
    }

    if (filters?.priority) {
      query.priority = filters.priority;
    }

    let queryBuilder = Task.find(query)
      .populate('creatorId', 'name email')
      .populate('assignedToId', 'name email');

    if (filters?.sortBy) {
      const sortOrder = filters.sortOrder === 'desc' ? -1 : 1;
      queryBuilder = queryBuilder.sort({ [filters.sortBy]: sortOrder });
    } else {
      queryBuilder = queryBuilder.sort({ createdAt: -1 });
    }

    return await queryBuilder;
  }

  /**
   * Find overdue tasks
   */
  async findOverdueTasks(userId?: string | mongoose.Types.ObjectId): Promise<ITask[]> {
    const query: any = {
      dueDate: { $lt: new Date() },
      status: { $ne: TaskStatus.COMPLETED },
    };

    if (userId) {
      query.$or = [{ creatorId: userId }, { assignedToId: userId }];
    }

    return await Task.find(query)
      .populate('creatorId', 'name email')
      .populate('assignedToId', 'name email')
      .sort({ dueDate: 1 });
  }

  /**
   * Update a task by ID
   */
  async updateById(
    id: string | mongoose.Types.ObjectId,
    updateData: Partial<ITask>
  ): Promise<ITask | null> {
    return await Task.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    })
      .populate('creatorId', 'name email')
      .populate('assignedToId', 'name email');
  }

  /**
   * Delete a task by ID
   */
  async deleteById(id: string | mongoose.Types.ObjectId): Promise<ITask | null> {
    const deletedTask = await Task.findByIdAndDelete(id);
    return deletedTask;
  }
}
