import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { UserRepository } from '../repositories/user.repository';
import { RegisterUserDtoType, LoginUserDtoType, UpdateUserDtoType } from '../dto/user.dto';
import { IUser } from '../models/User';

/**
 * Service layer for authentication and user management
 * Implements business logic for user operations
 */
export class AuthService {
  private userRepository: UserRepository;

  constructor() {
    this.userRepository = new UserRepository();
  }

  /**
   * Register a new user with hashed password
   * @throws Error if user already exists
   */
  async register(userData: RegisterUserDtoType): Promise<{ user: IUser; token: string }> {
    // Check if user already exists
    const existingUser = await this.userRepository.findByEmail(userData.email);
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(userData.password, 12);

    // Create user
    const user = await this.userRepository.create({
      ...userData,
      password: hashedPassword,
    });

    // Generate JWT token
    const token = this.generateToken(user._id.toString());

    return { user, token };
  }

  /**
   * Login user with email and password
   * @throws Error if credentials are invalid
   */
  async login(credentials: LoginUserDtoType): Promise<{ user: IUser; token: string }> {
    // Find user by email
    const user = await this.userRepository.findByEmail(credentials.email);
    if (!user) {
      throw new Error('Invalid email or password');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(credentials.password, user.password);
    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    // Generate JWT token
    const token = this.generateToken(user._id.toString());

    return { user, token };
  }

  /**
   * Get user profile by ID
   * @throws Error if user not found
   */
  async getProfile(userId: string): Promise<IUser> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  }

  /**
   * Update user profile
   * @throws Error if user not found
   */
  async updateProfile(userId: string, updateData: UpdateUserDtoType): Promise<IUser> {
    const user = await this.userRepository.updateById(userId, updateData);
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  }

  /**
   * Get all users (for task assignment)
   */
  async getAllUsers(): Promise<IUser[]> {
    return await this.userRepository.findAll();
  }

  /**
   * Generate JWT token for user authentication
   */
  private generateToken(userId: string): string {
    const secret = process.env.JWT_SECRET || 'fallback_secret_key';
    const expiresIn = process.env.JWT_EXPIRE || '7d';

    return jwt.sign({ userId }, secret, { expiresIn } as jwt.SignOptions);
  }

  /**
   * Verify JWT token and return user ID
   * @throws Error if token is invalid
   */
  verifyToken(token: string): string {
    try {
      const secret = process.env.JWT_SECRET || 'fallback_secret_key';
      const decoded = jwt.verify(token, secret) as { userId: string };
      return decoded.userId;
    } catch (error) {
      throw new Error('Invalid or expired token');
    }
  }
}
