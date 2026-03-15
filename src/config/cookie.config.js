import { env } from './env.js';
import { ACCESS_TOKEN_DURATION_MS, REFRESH_TOKEN_DURATION_MS } from './token.config.js';

export const COOKIE_NAMES = Object.freeze({
  ACCESS_TOKEN: env.accessTokenCookieName,
  REFRESH_TOKEN: env.refreshTokenCookieName
});

const IS_PROD = env.nodeEnv === 'production';

export const BASE_COOKIE_OPTIONS = Object.freeze({
  httpOnly: true,
  path: '/',
  sameSite: IS_PROD ? 'strict' : 'lax',
  secure: IS_PROD
});

export const getAccessTokenCookieOptions = () => ({
  ...BASE_COOKIE_OPTIONS,
  maxAge: ACCESS_TOKEN_DURATION_MS
});

export const getRefreshTokenCookieOptions = () => ({
  ...BASE_COOKIE_OPTIONS,
  maxAge: REFRESH_TOKEN_DURATION_MS
});

export const CLEAR_COOKIE_OPTIONS = Object.freeze({
  ...BASE_COOKIE_OPTIONS,
  maxAge: 0
});
