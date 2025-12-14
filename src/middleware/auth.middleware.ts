import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';

/**
 * Extended Request interface with user information
 */
export interface AuthRequest extends Request {
  userId?: string;
  body: any;
  params: any;
  query: any;
  cookies: any;
}

/**
 * Authentication middleware
 * Verifies JWT token from cookies and attaches user ID to request
 */
export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Get token from cookie
    const token = req.cookies.token;

    if (!token) {
      res.status(401).json({
        success: false,
        message: 'Authentication required. Please login.',
      });
      return;
    }

    // Verify token
    const authService = new AuthService();
    const userId = authService.verifyToken(token);

    // Attach user ID to request
    req.userId = userId;

    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Invalid or expired token. Please login again.',
    });
  }
};
