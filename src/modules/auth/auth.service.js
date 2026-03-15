import { v4 as uuidv4 } from 'uuid';
import { ROLE, TOKEN_TYPE } from '../../constants/index.js';
import {
  BadRequestError,
  UnauthorizedError
} from '../../utils/ApiError.js';
import {
  comparePassword,
  hashPassword
} from '../../utils/crypto.js';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken
} from '../../utils/jwt.js';
import { usersService } from '../users/users.service.js';
import { sessionService } from '../sessions/session.service.js';

const sanitizeUser = (user) => ({
  id: user.id,
  email: user.email,
  username: user.username,
  role: user.role,
  createdAt: user.createdAt
});

const createTokenBundle = async ({ user, userAgent, ipAddress, familyId }) => {
  const sessionId = uuidv4();
  const stableFamilyId = familyId ?? uuidv4();

  const refreshToken = signRefreshToken({
    sub: user.id,
    sessionId,
    familyId: stableFamilyId
  });

  await sessionService.createSession({
    sessionId,
    userId: user.id,
    familyId: stableFamilyId,
    rawRefreshToken: refreshToken,
    userAgent,
    ipAddress
  });

  const accessToken = signAccessToken({
    sub: user.id,
    email: user.email,
    username: user.username,
    role: user.role,
    sessionId,
    familyId: stableFamilyId
  });

  return {
    accessToken,
    refreshToken,
    sessionId,
    familyId: stableFamilyId
  };
};

export const authService = {
  async register({ email, username, password, role }, { userAgent, ipAddress }) {
    const passwordHash = await hashPassword(password);

    const user = await usersService.createUser({
      email,
      username,
      passwordHash,
      role: role ?? ROLE.USER
    });

    const tokens = await createTokenBundle({
      user,
      userAgent,
      ipAddress
    });

    return {
      user: sanitizeUser(user),
      ...tokens
    };
  },

  async login({ email, password }, { userAgent, ipAddress }) {
    const user = await usersService.findByEmail(email);
    if (!user) {
      throw new UnauthorizedError('Invalid credentials.');
    }

    const isPasswordValid = await comparePassword(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid credentials.');
    }

    const tokens = await createTokenBundle({
      user,
      userAgent,
      ipAddress
    });

    return {
      user: sanitizeUser(user),
      ...tokens
    };
  },

  async refresh(rawRefreshToken, { userAgent, ipAddress }) {
    const payload = verifyRefreshToken(rawRefreshToken);

    if (payload.tokenType !== TOKEN_TYPE.REFRESH) {
      throw new UnauthorizedError('Invalid refresh token type.');
    }

    const session = await sessionService.getSessionById(payload.sessionId);

    if (!session || session.userId !== payload.sub) {
      throw new UnauthorizedError('Session not found. Please sign in again.');
    }

    if (session.revokedAt) {
      throw new UnauthorizedError('Session is revoked. Please sign in again.');
    }

    if (session.expiresAt < new Date()) {
      await sessionService.revokeSession(session.id);
      throw new UnauthorizedError('Session expired. Please sign in again.');
    }

    if (session.isUsed) {
      await sessionService.revokeFamily(session.familyId);
      throw new UnauthorizedError('Refresh token reuse detected. All sessions in this device family are revoked.');
    }

    const isRefreshTokenValid = await sessionService.isRefreshTokenMatch(session, rawRefreshToken);
    if (!isRefreshTokenValid) {
      throw new UnauthorizedError('Invalid refresh token.');
    }

    await sessionService.markSessionUsed(session.id);

    const user = await usersService.findById(payload.sub);
    if (!user) {
      throw new BadRequestError('User no longer exists.');
    }

    const tokens = await createTokenBundle({
      user,
      userAgent,
      ipAddress,
      familyId: session.familyId
    });

    return {
      user: sanitizeUser(user),
      ...tokens
    };
  },

  async logoutCurrent(sessionId) {
    if (!sessionId) {
      return;
    }

    await sessionService.revokeSession(sessionId);
  },

  async logoutFamily(familyId) {
    if (!familyId) {
      return;
    }

    await sessionService.revokeFamily(familyId);
  },

  async logoutAll(userId) {
    if (!userId) {
      return;
    }

    await sessionService.revokeAllUserSessions(userId);
  }
};
