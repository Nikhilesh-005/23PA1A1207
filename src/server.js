import app from './app.js';
import env from './common/config/env.js';
import logger from './common/logger/logger.js';


const server = app.listen(env.PORT, () => {
  logger.info(`Server running on port ${env.PORT} in [${env.NODE_ENV}] mode`);
  logger.info(`Vehicle Scheduler Health Check: http://localhost:${env.PORT}${env.BASE_API_URL}/vehicle-scheduler/health`);
  logger.info(`Campus Notification Health Check: http://localhost:${env.PORT}${env.BASE_API_URL}/notification-service/health`);
});

// Graceful Shutdown on System Unhandled Promise Rejection
process.on('unhandledRejection', (reason) => {
  logger.error('UNHANDLED REJECTION! Gracefully shutting down...', reason);
  
  server.close(() => {
    process.exit(1);
  });
});


process.on('uncaughtException', (error) => {
  logger.error('UNCAUGHT EXCEPTION! Gracefully shutting down...', error);
  
  server.close(() => {
    process.exit(1);
  });
});
