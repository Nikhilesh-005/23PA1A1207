import notificationService from '../services/notificationService.js';
import logger from '../../../common/logger/logger.js';

/**
 * Controller to handle priority inbox requests.
 */
class NotificationController {
  /**
   * Endpoint handler to return sorted student notifications.
   * GET /api/notifications/priority/:studentId?limit=10
   */
  async getPriorityInbox(req, res, next) {
    try {
      const { studentId } = req.params;
      const limit = req.query.limit ? parseInt(req.query.limit, 10) : 10;

      logger.info(`Received Priority Inbox request for Student ID: ${studentId}, Limit: ${limit}`);

      // Call service layer logic
      const sortedNotifications = await notificationService.getStudentPriorityInbox(studentId, limit);

      // Return consistent API response
      return res.status(200).json({
        success: true,
        data: sortedNotifications
      });
    } catch (error) {
      // Forward unhandled exceptions to the global error handler
      next(error);
    }
  }
}

export default new NotificationController();
