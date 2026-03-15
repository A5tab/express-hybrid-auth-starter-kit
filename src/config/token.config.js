import { env } from './env.js';

const DURATION_UNITS_IN_MS = Object.freeze({
  ms: 1,
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
  d: 24 * 60 * 60 * 1000,
  w: 7 * 24 * 60 * 60 * 1000
});

export const parseDurationToMs = (duration, fallback) => {
  const normalized = String(duration ?? fallback).trim();

  if (/^\d+$/.test(normalized)) {
    return Number(normalized) * 1000;
  }

  const match = normalized.match(/^(\d+)(ms|s|m|h|d|w)$/i);
  if (!match) {
    throw new Error(`Invalid duration \"${normalized}\". Use values like \"15m\", \"1h\", \"7d\".`);
  }

  const [, value, unit] = match;
  return Number(value) * DURATION_UNITS_IN_MS[unit.toLowerCase()];
};

const parseOrCrash = (value, fallback, name) => {
  try {
    return parseDurationToMs(value, fallback);
  } catch {
    throw new Error(`[Config] Invalid ${name}: \"${value}\". Check your .env file.`);
  }
};

export const ACCESS_TOKEN_DURATION = env.accessTokenDuration;
export const REFRESH_TOKEN_DURATION = env.refreshTokenDuration;

export const ACCESS_TOKEN_DURATION_MS = parseOrCrash(
  ACCESS_TOKEN_DURATION,
  '15m',
  'ACCESS_TOKEN_DURATION'
);

export const REFRESH_TOKEN_DURATION_MS = parseOrCrash(
  REFRESH_TOKEN_DURATION,
  '7d',
  'REFRESH_TOKEN_DURATION'
);
