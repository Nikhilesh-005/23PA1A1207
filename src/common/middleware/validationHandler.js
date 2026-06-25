import { validationResult } from 'express-validator';
import AppError from '../errors/AppError.js';


export function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map(err => ({
      field: err.path,
      message: err.msg,
      location: err.location,
      value: err.value
    }));

    return next(
      AppError.badRequest('Validation failed', 'VALIDATION_ERROR', formattedErrors)
    );
  }
  next();
}
