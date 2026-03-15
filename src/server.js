import { app } from './app.js';
import { env } from './config/env.js';
import { logger } from './lib/logger.js';

app.listen(env.port, () => {
  logger.info(`Starter kit server listening on http://localhost:${env.port}`);
});
