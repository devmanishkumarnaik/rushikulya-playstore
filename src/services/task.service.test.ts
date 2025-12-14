import { TaskService } from '../services/task.service';
import { TaskRepository } from '../repositories/task.repository';
import { UserRepository } from '../repositories/user.repository';
import { TaskPriority, TaskStatus } from '../models/Task';
import mongoose from 'mongoose';

// Mock the repositories
jest.mock('../repositories/task.repository');
jest.mock('../repositories/user.repository');

describe('TaskService - createTask', () => {
  let taskService: TaskService;
  let mockTaskRepository: jest.Mocked<TaskRepository>;
  let mockUserRepository: jest.Mocked<UserRepository>;

  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();

    taskService = new TaskService();
    mockTaskRepository = (taskService as any).taskRepository;
    mockUserRepository = (taskService as any).userRepository;
  });

  /**
   * Test 1: Successfully create task without assignment
   */
  it('should create a task successfully without assigned user', async () => {
    const creatorId = new mongoose.Types.ObjectId().toString();
    const taskData = {
      title: 'Test Task',
      description: 'This is a test task',
      dueDate: new Date('2024-12-31').toISOString(),
      priority: TaskPriority.HIGH,
      status: TaskStatus.TODO,
    };

    const mockCreatedTask = {
      _id: new mongoose.Types.ObjectId(),
      ...taskData,
      dueDate: new Date(taskData.dueDate),
      creatorId: new mongoose.Types.ObjectId(creatorId),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    mockTaskRepository.create = jest.fn().mockResolvedValue(mockCreatedTask);

    const result = await taskService.createTask(taskData, creatorId);

    expect(mockTaskRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        title: taskData.title,
        description: taskData.description,
        priority: taskData.priority,
        status: taskData.status,
      })
    );
    expect(result).toEqual(mockCreatedTask);
  });

  /**
   * Test 2: Successfully create task with valid assigned user
   */
  it('should create a task with assigned user when user exists', async () => {
    const creatorId = new mongoose.Types.ObjectId().toString();
    const assignedUserId = new mongoose.Types.ObjectId().toString();

    const taskData = {
      title: 'Assigned Task',
      description: 'Task with assignment',
      dueDate: new Date('2024-12-31').toISOString(),
      priority: TaskPriority.MEDIUM,
      assignedToId: assignedUserId,
    };

    const mockAssignedUser = {
      _id: new mongoose.Types.ObjectId(assignedUserId),
      name: 'John Doe',
      email: 'john@example.com',
      password: 'hashedpassword',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockCreatedTask = {
      _id: new mongoose.Types.ObjectId(),
      ...taskData,
      dueDate: new Date(taskData.dueDate),
      creatorId: new mongoose.Types.ObjectId(creatorId),
      assignedToId: new mongoose.Types.ObjectId(assignedUserId),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    mockUserRepository.findById = jest.fn().mockResolvedValue(mockAssignedUser);
    mockTaskRepository.create = jest.fn().mockResolvedValue(mockCreatedTask);

    const result = await taskService.createTask(taskData, creatorId);

    expect(mockUserRepository.findById).toHaveBeenCalledWith(assignedUserId);
    expect(mockTaskRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        title: taskData.title,
        assignedToId: expect.any(mongoose.Types.ObjectId),
      })
    );
    expect(result).toEqual(mockCreatedTask);
  });

  /**
   * Test 3: Fail to create task when assigned user doesn't exist
   */
  it('should throw error when assigned user does not exist', async () => {
    const creatorId = new mongoose.Types.ObjectId().toString();
    const nonExistentUserId = new mongoose.Types.ObjectId().toString();

    const taskData = {
      title: 'Invalid Assignment',
      description: 'Task with non-existent user',
      dueDate: new Date('2024-12-31').toISOString(),
      priority: TaskPriority.LOW,
      assignedToId: nonExistentUserId,
    };

    mockUserRepository.findById = jest.fn().mockResolvedValue(null);

    await expect(taskService.createTask(taskData, creatorId)).rejects.toThrow(
      'Assigned user not found'
    );

    expect(mockUserRepository.findById).toHaveBeenCalledWith(nonExistentUserId);
    expect(mockTaskRepository.create).not.toHaveBeenCalled();
  });
});

describe('TaskService - updateTask', () => {
  let taskService: TaskService;
  let mockTaskRepository: jest.Mocked<TaskRepository>;
  let mockUserRepository: jest.Mocked<UserRepository>;

  beforeEach(() => {
    jest.clearAllMocks();
    taskService = new TaskService();
    mockTaskRepository = (taskService as any).taskRepository;
    mockUserRepository = (taskService as any).userRepository;
  });

  /**
   * Test 4: Successfully update task by creator
   */
  it('should allow task creator to update the task', async () => {
    const creatorId = new mongoose.Types.ObjectId().toString();
    const taskId = new mongoose.Types.ObjectId().toString();

    const existingTask = {
      _id: new mongoose.Types.ObjectId(taskId),
      title: 'Original Title',
      description: 'Original description',
      dueDate: new Date(),
      priority: TaskPriority.LOW,
      status: TaskStatus.TODO,
      creatorId: new mongoose.Types.ObjectId(creatorId),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const updateData = {
      title: 'Updated Title',
      status: TaskStatus.IN_PROGRESS,
    };

    const updatedTask = {
      ...existingTask,
      ...updateData,
    };

    mockTaskRepository.findById = jest.fn().mockResolvedValue(existingTask);
    mockTaskRepository.updateById = jest.fn().mockResolvedValue(updatedTask);

    const result = await taskService.updateTask(taskId, updateData, creatorId);

    expect(mockTaskRepository.findById).toHaveBeenCalledWith(taskId);
    expect(mockTaskRepository.updateById).toHaveBeenCalledWith(
      taskId,
      expect.objectContaining(updateData)
    );
    expect(result.task).toEqual(updatedTask);
  });

  /**
   * Test 5: Prevent unauthorized user from updating task
   */
  it('should throw error when unauthorized user tries to update task', async () => {
    const creatorId = new mongoose.Types.ObjectId().toString();
    const unauthorizedUserId = new mongoose.Types.ObjectId().toString();
    const taskId = new mongoose.Types.ObjectId().toString();

    const existingTask = {
      _id: new mongoose.Types.ObjectId(taskId),
      title: 'Protected Task',
      description: 'Description',
      dueDate: new Date(),
      priority: TaskPriority.MEDIUM,
      status: TaskStatus.TODO,
      creatorId: new mongoose.Types.ObjectId(creatorId),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const updateData = {
      title: 'Hacked Title',
    };

    mockTaskRepository.findById = jest.fn().mockResolvedValue(existingTask);

    await expect(
      taskService.updateTask(taskId, updateData, unauthorizedUserId)
    ).rejects.toThrow('You are not authorized to update this task');

    expect(mockTaskRepository.findById).toHaveBeenCalledWith(taskId);
    expect(mockTaskRepository.updateById).not.toHaveBeenCalled();
  });

  /**
   * Test 6: Track assignment changes for notifications
   */
  it('should track assignment changes when assignee is updated', async () => {
    const creatorId = new mongoose.Types.ObjectId().toString();
    const oldAssigneeId = new mongoose.Types.ObjectId().toString();
    const newAssigneeId = new mongoose.Types.ObjectId().toString();
    const taskId = new mongoose.Types.ObjectId().toString();

    const existingTask = {
      _id: new mongoose.Types.ObjectId(taskId),
      title: 'Assignment Test',
      description: 'Description',
      dueDate: new Date(),
      priority: TaskPriority.HIGH,
      status: TaskStatus.TODO,
      creatorId: new mongoose.Types.ObjectId(creatorId),
      assignedToId: new mongoose.Types.ObjectId(oldAssigneeId),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockNewAssignee = {
      _id: new mongoose.Types.ObjectId(newAssigneeId),
      name: 'New Assignee',
      email: 'new@example.com',
      password: 'hashedpassword',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const updateData = {
      assignedToId: newAssigneeId,
    };

    const updatedTask = {
      ...existingTask,
      assignedToId: new mongoose.Types.ObjectId(newAssigneeId),
    };

    mockTaskRepository.findById = jest.fn().mockResolvedValue(existingTask);
    mockUserRepository.findById = jest.fn().mockResolvedValue(mockNewAssignee);
    mockTaskRepository.updateById = jest.fn().mockResolvedValue(updatedTask);

    const result = await taskService.updateTask(taskId, updateData, creatorId);

    expect(result.previousAssignee).toBe(oldAssigneeId);
    expect(result.newAssignee).toBe(newAssigneeId);
    expect(mockUserRepository.findById).toHaveBeenCalledWith(newAssigneeId);
  });
});
