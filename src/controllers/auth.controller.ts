import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { AuthService } from '../services/auth.service';
import { RegisterUserDtoType, LoginUserDtoType, UpdateUserDtoType } from '../dto/user.dto';

/**
 * Controller for authentication and user management
 * Handles HTTP requests and responses
 */
export class AuthController {
  private authService: AuthService;

  constructor() {
    this.authService = new AuthService();
  }

  /**
   * Register a new user
   */
  register = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userData: RegisterUserDtoType = req.body;

      const { user, token } = await this.authService.register(userData);

      // Set token in HTTP-only cookie
      res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: {
          user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            createdAt: user.createdAt,
          },
        },
      });
    } catch (error) {
      console.error('❌ Registration error:', error);
      res.status(400);
      next(error);
    }
  };

  /**
   * Login user
   */
  login = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const credentials: LoginUserDtoType = req.body;

      const { user, token } = await this.authService.login(credentials);

      // Set token in HTTP-only cookie
      res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });

      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: {
          user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            createdAt: user.createdAt,
          },
        },
      });
    } catch (error) {
      console.error('❌ Login error:', error);
      res.status(401);
      next(error);
    }
  };

  /**
   * Logout user
   */
  logout = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Clear token cookie
      res.clearCookie('token');

      res.status(200).json({
        success: true,
        message: 'Logout successful',
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get current user profile
   */
  getProfile = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.userId!;

      const user = await this.authService.getProfile(userId);

      res.status(200).json({
        success: true,
        data: {
          user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            createdAt: user.createdAt,
          },
        },
      });
    } catch (error) {
      res.status(404);
      next(error);
    }
  };

  /**
   * Update user profile
   */
  updateProfile = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = req.userId!;
      const updateData: UpdateUserDtoType = req.body;

      const user = await this.authService.updateProfile(userId, updateData);

      res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        data: {
          user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            createdAt: user.createdAt,
          },
        },
      });
    } catch (error) {
      res.status(400);
      next(error);
    }
  };

  /**
   * Get all users (for task assignment)
   */
  getAllUsers = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const users = await this.authService.getAllUsers();

      res.status(200).json({
        success: true,
        data: {
          users: users.map((user) => ({
            _id: user._id,
            name: user.name,
            email: user.email,
          })),
        },
      });
    } catch (error) {
      next(error);
    }
  };
}
