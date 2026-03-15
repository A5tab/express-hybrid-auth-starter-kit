import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { ACCESS_TOKEN_DURATION, REFRESH_TOKEN_DURATION } from '../config/token.config.js';
import { TOKEN_TYPE } from '../constants/index.js';
import { UnauthorizedError } from './ApiError.js';

export const signAccessToken = (payload) => jwt.sign(
  { ...payload, tokenType: TOKEN_TYPE.ACCESS },
  env.accessTokenSecret,
  { expiresIn: ACCESS_TOKEN_DURATION }
);

export const signRefreshToken = (payload) => jwt.sign(
  { ...payload, tokenType: TOKEN_TYPE.REFRESH },
  env.refreshTokenSecret,
  { expiresIn: REFRESH_TOKEN_DURATION }
);

export const verifyAccessToken = (token) => {
  try {
    return jwt.verify(token, env.accessTokenSecret);
  } catch {
    throw new UnauthorizedError('Invalid or expired access token');
  }
};

export const verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, env.refreshTokenSecret);
  } catch {
    throw new UnauthorizedError('Invalid or expired refresh token');
  }
};
