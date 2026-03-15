import { Router } from 'express';

export const healthRoutes = Router();

healthRoutes.get('/', (_, res) => {
  res.status(200).json({
    success: true,
    statusCode: 200,
    message: 'Service healthy.',
    uptimeSeconds: Math.floor(process.uptime())
  });
});
