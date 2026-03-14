// Optional middleware: protect backend routes with a simple API key
// Set WIDGET_API_KEY in backend/.env to enable, or leave blank to disable

const validateApiKey = (req, res, next) => {
  const requiredKey = process.env.WIDGET_API_KEY;

  // If no key configured, skip validation (development mode)
  if (!requiredKey) return next();

  const provided =
    req.headers['x-api-key'] ||
    req.headers['authorization']?.replace('Bearer ', '');

  if (!provided || provided !== requiredKey) {
    return res.status(401).json({ error: 'Unauthorized: invalid API key' });
  }

  next();
};

module.exports = { validateApiKey };
