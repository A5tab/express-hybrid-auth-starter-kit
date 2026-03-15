import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

export const errorMiddleware = (error, _, res, __) => {
  const known = error instanceof ApiError;

  const statusCode = known ? error.statusCode : 500;
  const code = known ? error.code : 'INTERNAL_ERROR';
  const message = known ? error.message : 'Something went wrong.';
  const details = known ? error.details : null;

  return res.status(statusCode).json({
    success: false,
    statusCode,
    code,
    message,
    details,
    ...(env.nodeEnv !== 'production' && { stack: error.stack })
  });
};
