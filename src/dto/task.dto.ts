import { z } from 'zod';
import { TaskPriority, TaskStatus } from '../models/Task';

/**
 * DTO for creating a new task
 */
export const CreateTaskDto = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(100, 'Title cannot exceed 100 characters')
    .trim(),
  description: z.string().min(1, 'Description is required').trim(),
  dueDate: z.string().datetime('Invalid date format'),
  priority: z.nativeEnum(TaskPriority, {
    errorMap: () => ({ message: 'Invalid priority value' }),
  }),
  status: z
    .nativeEnum(TaskStatus, {
      errorMap: () => ({ message: 'Invalid status value' }),
    })
    .optional(),
  assignedToId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid user ID').optional(),
});

export type CreateTaskDtoType = z.infer<typeof CreateTaskDto>;

/**
 * DTO for updating an existing task
 */
export const UpdateTaskDto = z.object({
  title: z
    .string()
    .min(1, 'Title cannot be empty')
    .max(100, 'Title cannot exceed 100 characters')
    .trim()
    .optional(),
  description: z.string().min(1, 'Description cannot be empty').trim().optional(),
  dueDate: z.string().datetime('Invalid date format').optional(),
  priority: z
    .nativeEnum(TaskPriority, {
      errorMap: () => ({ message: 'Invalid priority value' }),
    })
    .optional(),
  status: z
    .nativeEnum(TaskStatus, {
      errorMap: () => ({ message: 'Invalid status value' }),
    })
    .optional(),
  assignedToId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, 'Invalid user ID')
    .nullable()
    .optional(),
});

export type UpdateTaskDtoType = z.infer<typeof UpdateTaskDto>;

/**
 * DTO for task query filters
 */
export const TaskFilterDto = z.object({
  status: z.nativeEnum(TaskStatus).optional(),
  priority: z.nativeEnum(TaskPriority).optional(),
  sortBy: z.enum(['dueDate', 'createdAt', 'priority', 'status']).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
});

export type TaskFilterDtoType = z.infer<typeof TaskFilterDto>;
