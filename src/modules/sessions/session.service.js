import { REFRESH_TOKEN_DURATION_MS } from '../../config/token.config.js';
import { compareHash, hashValue } from '../../utils/crypto.js';
import { sessionRepository } from './session.repository.js';

const createExpiryDate = (durationInMs, now = Date.now()) => new Date(now + durationInMs);

export const sessionService = {
  async createSession({ sessionId, userId, familyId, rawRefreshToken, userAgent, ipAddress }) {
    const refreshTokenHash = await hashValue(rawRefreshToken);
    const expiresAt = createExpiryDate(REFRESH_TOKEN_DURATION_MS);

    return sessionRepository.create({
      id: sessionId,
      userId,
      familyId,
      refreshTokenHash,
      userAgent,
      ipAddress,
      expiresAt
    });
  },

  async getSessionById(sessionId) {
    return sessionRepository.findById(sessionId);
  },

  async markSessionUsed(sessionId) {
    return sessionRepository.updateById(sessionId, { isUsed: true });
  },

  async revokeSession(sessionId) {
    return sessionRepository.updateById(sessionId, { revokedAt: new Date() });
  },

  async revokeFamily(familyId) {
    const sessions = await sessionRepository.findByFamilyId(familyId);
    await Promise.all(
      sessions.map((session) => sessionRepository.updateById(session.id, { revokedAt: new Date() }))
    );
  },

  async revokeAllUserSessions(userId) {
    const sessions = await sessionRepository.findByUserId(userId);
    await Promise.all(
      sessions.map((session) => sessionRepository.updateById(session.id, { revokedAt: new Date() }))
    );
  },

  async isRefreshTokenMatch(session, rawRefreshToken) {
    return compareHash(rawRefreshToken, session.refreshTokenHash);
  }
};
