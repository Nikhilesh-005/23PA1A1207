import axios from 'axios';
import env from '../config/env.js';
import AppError from '../errors/AppError.js';
import logger from '../logger/logger.js';

// Create pre-configured Axios instance
const apiClient = axios.create({
  baseURL: env.EXTERNAL_API_BASE_URL,
  timeout: env.API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Response interceptor to catch and transform errors into AppError instances
apiClient.interceptors.response.use(
  (response) => {
    // Return the deserialized body directly for easier usage in service layers
    return response.data;
  },
  (error) => {
    logger.error('Outbound HTTP request error', error);

    // Handle Request Timeout
    if (error.code === 'ECONNABORTED') {
      throw new AppError(
        'Request to external API timed out',
        504,
        'EXTERNAL_API_TIMEOUT'
      );
    }

    // Handle Network Failure (No Response received)
    if (!error.response) {
      throw new AppError(
        'External API is unreachable or network connection failed',
        503,
        'EXTERNAL_API_UNREACHABLE'
      );
    }

    // Handle Standard HTTP Error Statuses
    const { status, data } = error.response;
    const defaultMsg = `External API request failed with status: ${status}`;
    const apiMsg = data && (data.message || (data.error && data.error.message));
    const message = apiMsg || defaultMsg;

    switch (status) {
      case 400:
        throw AppError.badRequest(message, 'EXTERNAL_API_BAD_REQUEST');
      case 401:
        throw AppError.unauthorized(message, 'EXTERNAL_API_UNAUTHORIZED');
      case 403:
        throw AppError.forbidden(message, 'EXTERNAL_API_FORBIDDEN');
      case 404:
        throw AppError.notFound(message, 'EXTERNAL_API_NOT_FOUND');
      case 500:
      default:
        throw AppError.internal(
          message || 'External API encountered an internal error',
          'EXTERNAL_API_ERROR'
        );
    }
  }
);

export default apiClient;
