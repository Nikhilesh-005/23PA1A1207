import apiClient from '../../common/services/apiClient.js';
import AppError from '../../common/errors/AppError.js';
import logger from '../../common/logger/logger.js';
import { scheduleVehicles } from '../algorithms/knapsack.js';

/**
 * Service to manage vehicle maintenance scheduling.
 */
class SchedulerService {
  /**
   * Retrieves depots list, finds the matching depot, retrieves vehicles,
   * and runs the dynamic programming knapsack optimizer.
   *
   * @param {number} depotId - The ID of the depot to schedule for.
   * @returns {Promise<Object>} Optimized scheduling outcome.
   */
  async getOptimizedSchedule(depotId) {
    logger.info(`Fetching depots list from external API for scheduling...`);
    const depotsResponse = await apiClient.get('/depots');

    // Validate response payload structure
    if (!depotsResponse || !Array.isArray(depotsResponse.depots)) {
      throw AppError.internal(
        'Invalid response structure received from depots API',
        'EXTERNAL_API_MALFORMED_DATA'
      );
    }

    // Find the requested depot (coercing search parameter to number/string matching)
    const depot = depotsResponse.depots.find(d => Number(d.ID) === Number(depotId));
    if (!depot) {
      throw AppError.notFound(
        `Depot with ID ${depotId} does not exist in external records`,
        'DEPOT_NOT_FOUND'
      );
    }

    logger.info(`Depot ID ${depot.ID} located. MechanicHours limit: ${depot.MechanicHours}. Fetching vehicles...`);
    const vehiclesResponse = await apiClient.get('/vehicles');

    // Validate vehicles response structure
    if (!vehiclesResponse || !Array.isArray(vehiclesResponse.vehicles)) {
      throw AppError.internal(
        'Invalid response structure received from vehicles API',
        'EXTERNAL_API_MALFORMED_DATA'
      );
    }

    // Extract task listings
    const tasks = vehiclesResponse.vehicles;
    logger.info(`Fetched ${tasks.length} tasks. Running Knapsack DP scheduler...`);

    // Perform Knapsack allocation optimization
    const scheduleResult = scheduleVehicles(tasks, depot.MechanicHours);

    logger.info(`Knapsack scheduling optimization finished successfully. Selected: ${scheduleResult.selectedTasks.length} tasks`);

    return {
      depotId: depot.ID,
      mechanicHours: depot.MechanicHours,
      selectedTasks: scheduleResult.selectedTasks,
      totalDuration: scheduleResult.totalDuration,
      totalImpact: scheduleResult.totalImpact,
      remainingHours: scheduleResult.remainingHours
    };
  }
}

export default new SchedulerService();
