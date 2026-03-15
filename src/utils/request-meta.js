export const getRequestMeta = (req) => ({
  userAgent: req.headers['user-agent'] ?? 'unknown',
  ipAddress: req.ip
});
