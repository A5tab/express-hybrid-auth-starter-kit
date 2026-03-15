import { v4 as uuidv4 } from 'uuid';
import { memoryStore } from '../../lib/datastore/memory.store.js';
import { ConflictError } from '../../utils/ApiError.js';

export const usersService = {
  async createUser({ email, username, passwordHash, role }) {
    const emailKey = email.toLowerCase();

    if (memoryStore.usersByEmail.has(emailKey)) {
      throw new ConflictError('User with this email already exists.');
    }

    const now = new Date();
    const user = {
      id: uuidv4(),
      email: emailKey,
      username,
      passwordHash,
      role,
      createdAt: now,
      updatedAt: now
    };

    memoryStore.usersById.set(user.id, user);
    memoryStore.usersByEmail.set(emailKey, user.id);

    return user;
  },

  async findByEmail(email) {
    const emailKey = email.toLowerCase();
    const userId = memoryStore.usersByEmail.get(emailKey);
    if (!userId) {
      return null;
    }
    return memoryStore.usersById.get(userId) ?? null;
  },

  async findById(userId) {
    return memoryStore.usersById.get(userId) ?? null;
  }
};
