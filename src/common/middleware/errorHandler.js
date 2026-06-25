import env from '../config/env.js';
import AppError from '../errors/AppError.js';


export default function errorHandler(err, req, res, next) {
  let error = err;

  
  if (!(error instanceof AppError)) {
    const isDev = env.NODE_ENV === 'development';
    const message = isDev ? err.message : 'Internal Server Error';
    
    error = new AppError(message, 500, 'INTERNAL_ERROR', null);
    error.stack = err.stack; // Preserve stack trace for logging
    error.isOperational = false;
  }

  
  res.locals.error = error;

  const responseBody = {
    success: false,
    error: {
      code: error.errorCode,
      message: error.message,
      details: error.details
    }
  };

  // Attach stackk
  if (env.NODE_ENV === 'development') {
    responseBody.error.stack = error.stack;
  }

  res.status(error.statusCode).json(responseBody);
}
