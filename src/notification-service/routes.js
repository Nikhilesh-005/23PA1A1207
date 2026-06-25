import { Router } from 'express';
import notificationController from './stage6/controllers/notificationController.js';
import { validatePriorityInboxParams } from './stage6/validators/notificationValidator.js';

const router = Router();

/**
 * Health check endpoint for the Campus Notification Service.
 * GET /api/notification-service/health
 */
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    service: 'Campus Notification Microservice',
    status: 'UP',
    timestamp: new Date().toISOString()
  });
});

/**
 * Priority Inbox endpoint.
 * GET /api/notifications/priority/:studentId?limit=10
 */
router.get(
  '/priority/:studentId', 
  validatePriorityInboxParams, 
  notificationController.getPriorityInbox.bind(notificationController)
);

export default router;
