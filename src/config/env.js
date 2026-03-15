import dotenv from 'dotenv';

dotenv.config();

const required = ['ACCESS_TOKEN_SECRET', 'REFRESH_TOKEN_SECRET'];

for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`[Config] Missing required environment variable: ${key}`);
  }
}

export const env = Object.freeze({
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 4000),
  clientOrigin: process.env.CLIENT_ORIGIN ?? 'http://localhost:3000',
  accessTokenSecret: process.env.ACCESS_TOKEN_SECRET,
  refreshTokenSecret: process.env.REFRESH_TOKEN_SECRET,
  accessTokenDuration: process.env.ACCESS_TOKEN_DURATION ?? '15m',
  refreshTokenDuration: process.env.REFRESH_TOKEN_DURATION ?? '7d',
  accessTokenCookieName: process.env.ACCESS_TOKEN_COOKIE_NAME ?? 'accessToken',
  refreshTokenCookieName: process.env.REFRESH_TOKEN_COOKIE_NAME ?? 'refresh_token',
  accessTokenInCookie: String(process.env.ACCESS_TOKEN_IN_COOKIE ?? 'false').toLowerCase() === 'true',
  bcryptSaltRounds: Number(process.env.BCRYPT_SALT_ROUNDS ?? 10)
});

if (!Number.isInteger(env.port) || env.port <= 0) {
  throw new Error('[Config] PORT must be a valid positive integer.');
}

if (!Number.isInteger(env.bcryptSaltRounds) || env.bcryptSaltRounds < 4) {
  throw new Error('[Config] BCRYPT_SALT_ROUNDS must be an integer >= 4.');
}
