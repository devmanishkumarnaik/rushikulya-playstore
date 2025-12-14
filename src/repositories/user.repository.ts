import mongoose from 'mongoose';
import { User, IUser } from '../models/User';

/**
 * Repository layer for User data access
 * Handles all database operations related to users
 */
export class UserRepository {
  /**
   * Find a user by email
   */
  async findByEmail(email: string): Promise<IUser | null> {
    return await User.findOne({ email });
  }

  /**
   * Find a user by ID
   */
  async findById(id: string | mongoose.Types.ObjectId): Promise<IUser | null> {
    return await User.findById(id);
  }

  /**
   * Create a new user
   */
  async create(userData: Partial<IUser>): Promise<IUser> {
    const user = new User(userData);
    return await user.save();
  }

  /**
   * Update user by ID
   */
  async updateById(
    id: string | mongoose.Types.ObjectId,
    updateData: Partial<IUser>
  ): Promise<IUser | null> {
    return await User.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });
  }

  /**
   * Delete user by ID
   */
  async deleteById(id: string | mongoose.Types.ObjectId): Promise<IUser | null> {
    return await User.findByIdAndDelete(id);
  }

  /**
   * Get all users (excluding passwords)
   */
  async findAll(): Promise<IUser[]> {
    return await User.find().select('-password');
  }
}
