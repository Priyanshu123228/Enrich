import { Router } from 'express';
import {
  subscribePush,
  getNotificationStatus,
  sendTestNotification,
  trigger2HourReminderCheck
} from '../controllers/notification.controller.js';
import { verifyJWT } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';
import { inquiryLimiter } from '../middlewares/rateLimiter.middleware.js';

const router = Router();

// Public subscription endpoint with anti-spam rate limiting
router.post('/subscribe', inquiryLimiter, subscribePush);

// Admin-only notification diagnostics and manual reminder trigger
router.get('/status', verifyJWT, authorizeRoles('admin'), getNotificationStatus);
router.post('/test', verifyJWT, authorizeRoles('admin'), sendTestNotification);
router.post('/check-reminders', verifyJWT, authorizeRoles('admin'), trigger2HourReminderCheck);

export default router;
