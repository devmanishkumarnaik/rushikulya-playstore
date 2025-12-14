import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import cookie from 'cookie';
import { AuthService } from './services/auth.service';

/**
 * Socket.io configuration and real-time event handling
 */

interface SocketData {
  userId: string;
}

export const initializeSocket = (httpServer: HttpServer): Server => {
  const io = new Server(httpServer, {
    cors: {
      origin: (origin, callback) => {
        // Allow requests with no origin
        if (!origin) return callback(null, true);
        
        // Allow localhost for development
        if (origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:')) {
          return callback(null, true);
        }
        
        // Allow configured client URL
        if (origin === process.env.CLIENT_URL) {
          return callback(null, true);
        }
        
        // Allow any onrender.com subdomain in production
        if (process.env.NODE_ENV === 'production' && origin.endsWith('.onrender.com')) {
          return callback(null, true);
        }
        
        callback(new Error('Not allowed by CORS'));
      },
      credentials: true,
    },
  });

  const authService = new AuthService();

  // Authentication middleware for Socket.io
  io.use(async (socket: Socket, next) => {
    try {
      // Parse cookies from handshake headers
      const cookies = cookie.parse(socket.handshake.headers.cookie || '');
      const token = cookies.token;

      if (!token) {
        return next(new Error('Authentication error: No token provided'));
      }

      // Verify token
      const userId = authService.verifyToken(token);
      
      // Attach user ID to socket
      (socket.data as SocketData).userId = userId;

      next();
    } catch (error) {
      next(new Error('Authentication error: Invalid token'));
    }
  });

  // Connection handling
  io.on('connection', (socket: Socket) => {
    const userId = (socket.data as SocketData).userId;
    console.log(`User connected: ${userId}`);

    // Join user's personal room for targeted notifications
    socket.join(`user:${userId}`);

    /**
     * Handle task creation
     */
    socket.on('task:created', (data: { task: any }) => {
      console.log('Task created event received:', data.task._id);
      
      // Broadcast to ALL connected clients (including sender for consistency)
      io.emit('task:created', data);

      // If task is assigned, notify the assignee
      if (data.task.assignedToId) {
        io.to(`user:${data.task.assignedToId}`).emit('notification', {
          type: 'task_assigned',
          message: `You have been assigned a new task: ${data.task.title}`,
          task: data.task,
          timestamp: new Date(),
        });
      }
    });

    /**
     * Handle task updates
     */
    socket.on('task:updated', (data: { task: any; assignmentChanged?: boolean; newAssignee?: string }) => {
      console.log('Task updated event received:', data.task._id);

      // Broadcast to ALL connected clients (including sender for consistency)
      io.emit('task:updated', data);

      // If assignment changed, notify the new assignee
      if (data.assignmentChanged && data.newAssignee) {
        io.to(`user:${data.newAssignee}`).emit('notification', {
          type: 'task_assigned',
          message: `You have been assigned to task: ${data.task.title}`,
          task: data.task,
          timestamp: new Date(),
        });
      }
    });

    /**
     * Handle task deletion
     */
    socket.on('task:deleted', (data: { taskId: string }) => {
      console.log('Task deleted event received:', data.taskId);

      // Broadcast to ALL connected clients (including sender for consistency)
      io.emit('task:deleted', data);
    });

    /**
     * Handle disconnection
     */
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${userId}`);
    });

    /**
     * Handle errors
     */
    socket.on('error', (error) => {
      console.error('Socket error:', error);
    });
  });

  return io;
};
