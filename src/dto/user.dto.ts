import { z } from 'zod';

/**
 * DTO for user registration
 */
export const RegisterUserDto = z.object({
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name cannot exceed 50 characters')
    .trim(),
  email: z
    .string()
    .email('Please provide a valid email address')
    .toLowerCase()
    .trim(),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(100, 'Password cannot exceed 100 characters'),
});

export type RegisterUserDtoType = z.infer<typeof RegisterUserDto>;

/**
 * DTO for user login
 */
export const LoginUserDto = z.object({
  email: z
    .string()
    .email('Please provide a valid email address')
    .toLowerCase()
    .trim(),
  password: z.string().min(1, 'Password is required'),
});

export type LoginUserDtoType = z.infer<typeof LoginUserDto>;

/**
 * DTO for updating user profile
 */
export const UpdateUserDto = z.object({
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name cannot exceed 50 characters')
    .trim()
    .optional(),
});

export type UpdateUserDtoType = z.infer<typeof UpdateUserDto>;
