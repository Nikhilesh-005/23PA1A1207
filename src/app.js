import express from 'express';
import cors from 'cors';
import env from './common/config/env.js';
import loggingMiddleware from './common/middleware/loggingMiddleware.js';
import errorHandler from './common/middleware/errorHandler.js';
import AppError from './common/errors/AppError.js';


import mockExternalApi from './common/middleware/mockExternalApi.js';


import vehicleSchedulerRoutes from './vehicle-scheduler/routes.js';
import notificationServiceRoutes from './notification-service/routes.js';

const app = express();


app.use(cors());


app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.use(loggingMiddleware);


app.get('/health', (req, res) => {
  res.json({
    status: 'UP',
    message: 'Backend Evaluation Services Gateway Active',
    timestamp: new Date().toISOString()
  });
});


app.use(`${env.BASE_API_URL}/mock-external`, mockExternalApi);

app.use(`${env.BASE_API_URL}/vehicle-scheduler`, vehicleSchedulerRoutes);
app.use(`${env.BASE_API_URL}/notifications`, notificationServiceRoutes);
app.use(`${env.BASE_API_URL}/notification-service`, notificationServiceRoutes);


app.use((req, res, next) => {
  next(AppError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
});


app.use(errorHandler);

export default app;
