import { Router } from 'express';
import { asyncHandler } from '../../utils/async-handler.js';
import { authenticate } from '../../middleware/authenticate.js';
import { authController } from './auth.controller.js';

export const authRoutes = Router();

authRoutes.post('/register', asyncHandler(authController.register));
authRoutes.post('/login', asyncHandler(authController.login));
authRoutes.post('/refresh', asyncHandler(authController.refresh));
authRoutes.post('/logout', authenticate, asyncHandler(authController.logout));
authRoutes.post('/logout/all', authenticate, asyncHandler(authController.logoutAll));
authRoutes.get('/me', authenticate, asyncHandler(authController.me));
