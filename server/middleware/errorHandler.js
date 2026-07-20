import mongoose from 'mongoose';
import { env } from '../config/env.js';

export const notFound = (request, response) => response.status(404).json({
  success: false,
  message: `Route not found: ${request.method} ${request.originalUrl}`,
});

export const errorHandler = (error, _request, response, _next) => {
  let statusCode = error.statusCode ?? 500;
  let message = error.message || 'Internal server error';
  let details = error.details;

  if (error instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = 'Invalid resource identifier';
  }
  if (error?.code === 11000) {
    statusCode = 409;
    message = `A record with this ${Object.keys(error.keyPattern ?? {})[0] ?? 'value'} already exists`;
  }
  if (error instanceof mongoose.Error.ValidationError) {
    statusCode = 422;
    message = 'Validation failed';
    details = Object.values(error.errors).map(({ path, message: validationMessage }) => ({
      field: path,
      message: validationMessage,
    }));
  }

  response.status(statusCode).json({
    success: false,
    message: statusCode === 500 && env.NODE_ENV === 'production' ? 'Internal server error' : message,
    ...(details && { details }),
    ...(env.NODE_ENV === 'development' && statusCode === 500 && { stack: error.stack }),
  });
};

