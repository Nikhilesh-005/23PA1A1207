import apiClient from '../../../common/services/apiClient.js';
import AppError from '../../../common/errors/AppError.js';
import logger from '../../../common/logger/logger.js';
import { getPriorityInbox } from '../algorithms/prioritySorter.js';

/**
 * Service to manage student priority inbox lookup.
 */
class NotificationService {
  /**
   * Fetches notification list, filters for specified student, and applies sorting rules.
   *
   * @param {number} studentId - Target student ID.
   * @param {number} limit - Maximum number of notifications to return.
   * @returns {Promise<Array>} Sorted priority inbox list.
   */
  async getStudentPriorityInbox(studentId, limit) {
    logger.info(`Fetching notifications from external API for Student ID: ${studentId}...`);
    const response = await apiClient.get('/notifications');

    // Validate response payload structure
    if (!response || !Array.isArray(response.notifications)) {
      throw AppError.internal(
        'Invalid response structure received from notifications API',
        'EXTERNAL_API_MALFORMED_DATA'
      );
    }

    // Filter by studentId (coerced type checking)
    const studentNotifications = response.notifications.filter(
      n => Number(n.studentId) === Number(studentId)
    );

    logger.info(`Found ${studentNotifications.length} alerts for Student ID: ${studentId}. Sorting...`);

    // Run priority sorting
    const sortedInbox = getPriorityInbox(studentNotifications, limit);

    return sortedInbox;
  }
}

export default new NotificationService();
