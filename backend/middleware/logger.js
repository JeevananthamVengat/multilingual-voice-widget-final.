// Simple in-memory request logger
// In production, replace with Winston/Pino + persistent storage

const stats = {
  requests:    0,
  transcribed: 0,
  chatSent:    0,
  smsSent:     0,
  emailSent:   0,
  callsMade:   0,
  errors:      0,
  startTime:   Date.now(),
};

const logger = (req, res, next) => {
  const start = Date.now();
  stats.requests++;

  res.on('finish', () => {
    const ms = Date.now() - start;
    const path = req.path;

    if (res.statusCode >= 400) stats.errors++;
    if (path.startsWith('/api/transcribe') && res.statusCode < 400) stats.transcribed++;
    if (path.startsWith('/api/chat')       && res.statusCode < 400) stats.chatSent++;
    if (path.startsWith('/api/sms/send')   && res.statusCode < 400) stats.smsSent++;
    if (path.startsWith('/api/email/send') && res.statusCode < 400) stats.emailSent++;
    if (path.startsWith('/api/call/make')  && res.statusCode < 400) stats.callsMade++;

    if (process.env.NODE_ENV !== 'production') {
      const color = res.statusCode < 400 ? '\x1b[32m' : '\x1b[31m';
      console.log(`${color}${res.statusCode}\x1b[0m ${req.method} ${req.path} ${ms}ms`);
    }
  });

  next();
};

const getStats = () => ({
  ...stats,
  uptimeSeconds: Math.floor((Date.now() - stats.startTime) / 1000),
});

module.exports = { logger, getStats };
