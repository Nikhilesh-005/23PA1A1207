import { Router } from 'express';
import schedulerController from './controllers/schedulerController.js';
import { validateScheduleParams } from './validators/schedulerValidator.js';

const router = Router();

/**
 * Health check endpoint for the Vehicle Maintenance Scheduler Service.
 * GET /api/vehicle-scheduler/health
 */
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    service: 'Vehicle Maintenance Scheduler Microservice',
    status: 'UP',
    timestamp: new Date().toISOString()
  });
});


router.get('/schedule/:depotId', validateScheduleParams, schedulerController.getSchedule.bind(schedulerController));

export default router;
