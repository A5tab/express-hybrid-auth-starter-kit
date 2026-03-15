import { z } from 'zod';
import { ROLE } from '../../constants/index.js';

export const registerSchema = z.object({
  email: z.email().trim().toLowerCase(),
  username: z.string().trim().min(3).max(50),
  password: z.string().min(8).max(100),
  role: z.enum([ROLE.ADMIN, ROLE.USER]).optional()
});

export const loginSchema = z.object({
  email: z.email().trim().toLowerCase(),
  password: z.string().min(1)
});
