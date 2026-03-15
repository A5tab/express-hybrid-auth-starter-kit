import { COOKIE_NAMES } from '../config/cookie.config.js';
import { TOKEN_TYPE } from '../constants/index.js';
import { UnauthorizedError } from '../utils/ApiError.js';
import { verifyAccessToken } from '../utils/jwt.js';

export const authenticate = (req, _, next) => {
  try {
    const bearerToken = req.header('Authorization')?.replace('Bearer ', '');
    const cookieToken = req.cookies?.[COOKIE_NAMES.ACCESS_TOKEN];
    const token = bearerToken || cookieToken;

    if (!token) {
      throw new UnauthorizedError('Access token missing.');
    }

    const payload = verifyAccessToken(token);

    if (payload.tokenType !== TOKEN_TYPE.ACCESS) {
      throw new UnauthorizedError('Invalid access token type.');
    }

    req.user = {
      userId: payload.sub,
      sessionId: payload.sessionId,
      familyId: payload.familyId,
      email: payload.email,
      username: payload.username,
      role: payload.role
    };

    next();
  } catch (error) {
    next(error);
  }
};
