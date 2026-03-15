import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';

export const hashValue = async (rawValue) => bcrypt.hash(rawValue, env.bcryptSaltRounds);

export const compareHash = async (rawValue, hashedValue) => bcrypt.compare(rawValue, hashedValue);

export const hashPassword = hashValue;

export const comparePassword = compareHash;
