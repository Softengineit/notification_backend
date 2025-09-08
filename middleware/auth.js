// Simple API key auth middleware
// Usage: set process.env.API_KEY, then send header: X-API-Key: <key>

module.exports = function apiKeyAuth(req, res, next) {
  const configuredKey = process.env.API_KEY;

  // If no API key configured, allow all (useful in local dev)
  if (!configuredKey) return next();

  const provided = req.header('X-API-Key') || req.header('x-api-key');
  if (!provided || provided !== configuredKey) {
    return res.fail ? res.fail(401, 'Unauthorized: invalid or missing API key') : res.status(401).json({ error: 'Unauthorized: invalid or missing API key' });
  }
  next();
};
