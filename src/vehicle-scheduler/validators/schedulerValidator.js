import { param } from 'express-validator';
import { validate } from '../../common/middleware/validationHandler.js';

/**
 * Validates request input parameters for the scheduling API.
 * Ensures 'depotId' exists and is a valid integer.
 */
export const validateScheduleParams = [
  param('depotId')
    .exists().withMessage('Depot ID parameter is required')
    .isInt({ min: 1 }).withMessage('Depot ID must be a positive integer'),
  validate
];
