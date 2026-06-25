import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env file
dotenv.config();

const config = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT || '5000', 10),
  BASE_API_URL: process.env.BASE_API_URL || '/api',
  EXTERNAL_API_BASE_URL: process.env.EXTERNAL_API_BASE_URL || 'http://localhost:5000/api/mock-external',
  API_TIMEOUT: parseInt(process.env.API_TIMEOUT || '5000', 10),
  LOG_LEVEL: (process.env.LOG_LEVEL || 'info').toLowerCase(),
};

// Basic validation for config parameters
if (isNaN(config.PORT)) {
  config.PORT = 5000;
}

if (isNaN(config.API_TIMEOUT)) {
  config.API_TIMEOUT = 5000;
}

const validLogLevels = ['debug', 'info', 'warn', 'error'];
if (!validLogLevels.includes(config.LOG_LEVEL)) {
  config.LOG_LEVEL = 'info';
}

export default config;
