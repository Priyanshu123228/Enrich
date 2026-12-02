import { Router } from 'express';
import {
  signup,
  login,
  googleAuth,
  logout,
  forgotPassword,
  resetPassword,
  getCurrentUser,
  updateProfile,
  changePassword
} from '../controllers/auth.controller.js';
import { verifyJWT } from '../middlewares/auth.middleware.js';
import {
  authLimiter,
  passwordResetLimiter
} from '../middlewares/rateLimiter.middleware.js';
import {
  validateSignup,
  validateLogin,
  validateForgotPassword,
  validateResetPassword,
  validateProfileUpdate,
  validateChangePassword
} from '../middlewares/validator.middleware.js';

const router = Router();

// ==========================================
// 1. PUBLIC REGISTRATION
// ==========================================
router.post('/signup', authLimiter, validateSignup, signup);
router.post('/register', authLimiter, validateSignup, signup);

// ==========================================
// 2. AUTHENTICATION & SESSION
// ==========================================
router.post('/login', authLimiter, validateLogin, login);
router.post('/google', authLimiter, googleAuth);
router.post('/logout', logout);

// ==========================================
// 3. PASSWORD RESET FLOW (EMAIL LINK)
// ==========================================
router.post('/forgot-password', passwordResetLimiter, validateForgotPassword, forgotPassword);
router.post('/reset-password', passwordResetLimiter, validateResetPassword, resetPassword);

// ==========================================
// 4. PROTECTED USER PROFILE & SETTINGS
// ==========================================
router.get('/me', verifyJWT, getCurrentUser);
router.put('/profile', verifyJWT, validateProfileUpdate, updateProfile);
router.put('/change-password', verifyJWT, validateChangePassword, changePassword);

export default router;
