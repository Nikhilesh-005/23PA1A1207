import { param, query } from 'express-validator';
import { validate } from '../../../common/middleware/validationHandler.js';

/**
 * Validates parameters for the priority inbox API.
 * Verifies studentId path is integer, and limit query is integer if provided.
 */
export const validatePriorityInboxParams = [
  param('studentId')
    .exists().withMessage('Student ID parameter is required')
    .isInt({ min: 1 }).withMessage('Student ID must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1 }).withMessage('Query limit must be a positive integer'),
  validate
];
