import { env } from '../../config/env.js';
import {
  CLEAR_COOKIE_OPTIONS,
  COOKIE_NAMES,
  getAccessTokenCookieOptions,
  getRefreshTokenCookieOptions
} from '../../config/cookie.config.js';
import { ApiResponse } from '../../utils/ApiResponse.js';
import { BadRequestError, UnauthorizedError } from '../../utils/ApiError.js';
import { getRequestMeta } from '../../utils/request-meta.js';
import { authService } from './auth.service.js';
import { loginSchema, registerSchema } from './auth.validation.js';

const setAuthCookies = (res, { accessToken, refreshToken }) => {
  res.cookie(COOKIE_NAMES.REFRESH_TOKEN, refreshToken, getRefreshTokenCookieOptions());

  if (env.accessTokenInCookie) {
    res.cookie(COOKIE_NAMES.ACCESS_TOKEN, accessToken, getAccessTokenCookieOptions());
  }
};

const clearAuthCookies = (res) => {
  res.clearCookie(COOKIE_NAMES.REFRESH_TOKEN, CLEAR_COOKIE_OPTIONS);
  res.clearCookie(COOKIE_NAMES.ACCESS_TOKEN, CLEAR_COOKIE_OPTIONS);
};

const parseOrThrow = (schema, payload) => {
  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    throw new BadRequestError('Validation failed.', { details: parsed.error.issues });
  }
  return parsed.data;
};

export const authController = {
  async register(req, res) {
    const data = parseOrThrow(registerSchema, req.body);
    const meta = getRequestMeta(req);

    const result = await authService.register(data, meta);

    setAuthCookies(res, result);

    return res
      .status(201)
      .json(new ApiResponse(201, {
        user: result.user,
        accessToken: result.accessToken
      }, 'User registered successfully.'));
  },

  async login(req, res) {
    const data = parseOrThrow(loginSchema, req.body);
    const meta = getRequestMeta(req);

    const result = await authService.login(data, meta);

    setAuthCookies(res, result);

    return res
      .status(200)
      .json(new ApiResponse(200, {
        user: result.user,
        accessToken: result.accessToken
      }, 'Login successful.'));
  },

  async refresh(req, res) {
    const rawRefreshToken = req.cookies?.[COOKIE_NAMES.REFRESH_TOKEN];

    if (!rawRefreshToken) {
      throw new UnauthorizedError('Refresh token missing.');
    }

    const meta = getRequestMeta(req);
    const result = await authService.refresh(rawRefreshToken, meta);

    setAuthCookies(res, result);

    return res
      .status(200)
      .json(new ApiResponse(200, {
        user: result.user,
        accessToken: result.accessToken
      }, 'Token rotated successfully.'));
  },

  async logout(req, res) {
    await authService.logoutCurrent(req.auth?.sessionId);
    clearAuthCookies(res);

    return res.status(200).json(new ApiResponse(200, null, 'Logged out from current session.'));
  },

  async logoutAll(req, res) {
    await authService.logoutAll(req.auth?.userId);
    clearAuthCookies(res);

    return res.status(200).json(new ApiResponse(200, null, 'Logged out from all sessions.'));
  },

  async me(req, res) {
    return res.status(200).json(new ApiResponse(200, { auth: req.auth }, 'Authenticated user context.'));
  }
};
