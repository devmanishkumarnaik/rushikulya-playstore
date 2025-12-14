import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validation.middleware';
import { RegisterUserDto, LoginUserDto, UpdateUserDto } from '../dto/user.dto';

const router = Router();
const authController = new AuthController();

/**
 * Authentication and User routes
 */

// Public routes
router.post('/register', validate(RegisterUserDto), authController.register);
router.post('/login', validate(LoginUserDto), authController.login);

// Protected routes (require authentication)
router.post('/logout', authenticate, authController.logout);
router.get('/profile', authenticate, authController.getProfile);
router.put('/profile', authenticate, validate(UpdateUserDto), authController.updateProfile);
router.get('/users', authenticate, authController.getAllUsers);

export default router;
