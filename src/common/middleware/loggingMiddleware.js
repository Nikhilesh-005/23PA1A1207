import { v4 as uuidv4 } from 'uuid';
import logger from '../logger/logger.js';

export default function loggingMiddleware(req, res, next) {
  const requestId = uuidv4();
  req.id = requestId;
  res.setHeader('X-Request-ID', requestId);

  const startTime = Date.now();

  // Log detailed request structure at DEBUG level
  logger.debug(`Incoming Request [ID: ${requestId}]`, {
    method: req.method,
    url: req.originalUrl || req.url,
    headers: req.headers,
    query: req.query,
    params: req.params,
    body: req.body
  });

  // Intercept the response finish event to calculate response time
  res.on('finish', () => {
    const responseTime = Date.now() - startTime;
    const statusCode = res.statusCode;
    
    const logData = {
      requestId,
      method: req.method,
      url: req.originalUrl || req.url,
      headers: req.headers,
      query: req.query,
      params: req.params,
      body: req.body,
      statusCode,
      responseTime: `${responseTime}ms`
    };

    // include caught error
    if (res.locals.error) {
      logData.error = res.locals.error;
    }

    const logMessage = `${req.method} ${req.originalUrl || req.url} - Status: ${statusCode} (${responseTime}ms)`;

    if (statusCode >= 500) {
      logger.error(logMessage, res.locals.error, logData);
    } else if (statusCode >= 400) {
      logger.warn(logMessage, logData);
    } else {
      logger.info(logMessage, logData);
    }
  });

  next();
}
