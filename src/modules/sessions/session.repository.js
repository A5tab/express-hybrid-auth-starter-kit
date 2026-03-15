import { v4 as uuidv4 } from 'uuid';
import { memoryStore } from '../../lib/datastore/memory.store.js';

export const sessionRepository = {
  async create(input) {
    const now = new Date();
    const session = {
      id: input.id ?? uuidv4(),
      userId: input.userId,
      familyId: input.familyId ?? uuidv4(),
      refreshTokenHash: input.refreshTokenHash,
      isUsed: false,
      revokedAt: null,
      userAgent: input.userAgent,
      ipAddress: input.ipAddress,
      expiresAt: input.expiresAt,
      createdAt: now,
      updatedAt: now
    };

    memoryStore.sessionsById.set(session.id, session);
    return session;
  },

  async findById(sessionId) {
    return memoryStore.sessionsById.get(sessionId) ?? null;
  },

  async updateById(sessionId, patch) {
    const current = memoryStore.sessionsById.get(sessionId);
    if (!current) {
      return null;
    }

    const updated = {
      ...current,
      ...patch,
      updatedAt: new Date()
    };

    memoryStore.sessionsById.set(sessionId, updated);
    return updated;
  },

  async findByFamilyId(familyId) {
    return [...memoryStore.sessionsById.values()].filter((session) => session.familyId === familyId);
  },

  async findByUserId(userId) {
    return [...memoryStore.sessionsById.values()].filter((session) => session.userId === userId);
  }
};
