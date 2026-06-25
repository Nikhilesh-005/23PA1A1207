import schedulerService from '../services/schedulerService.js';
import logger from '../../common/logger/logger.js';


class SchedulerController {

  async getSchedule(req, res, next) {
    try {
      const { depotId } = req.params;
      logger.info(`Received scheduling request for Depot ID: ${depotId}`);

      
      const scheduleData = await schedulerService.getOptimizedSchedule(depotId);

  
      return res.status(200).json({
        success: true,
        data: scheduleData
      });
    } catch (error) {
      
      next(error);
    }
  }
}

export default new SchedulerController();
