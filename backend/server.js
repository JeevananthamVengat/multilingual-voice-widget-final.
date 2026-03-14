require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { logger, getStats } = require('./middleware/logger');

const app = express();

// ─── Security Middleware ────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(logger);

// Rate limiting
const limiter = rateLimit({ windowMs: 60 * 1000, max: 100 });
app.use('/api/', limiter);

// ─── Routes ─────────────────────────────────────────────────
app.use('/api/chat',       require('./routes/chat'));
app.use('/api/transcribe', require('./routes/transcribe'));
app.use('/api/tts',        require('./routes/tts'));
app.use('/api/sms',        require('./routes/sms'));
app.use('/api/email',      require('./routes/email'));
app.use('/api/call',       require('./routes/call'));

// ─── Health Check ────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    services: {
      groq:   !!process.env.GROQ_API_KEY,
      sms:    !!(process.env.FAST2SMS_API_KEY || process.env.TEXTBELT_API_KEY),
      email:  !!(process.env.EMAIL_USER && process.env.EMAIL_APP_PASSWORD),
      call:   !!(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN),
    }
  });
});

// ─── Usage Stats ─────────────────────────────────────────────
app.get('/api/stats', (req, res) => {
  res.json(getStats());
});

// ─── Error Handler ───────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('[Server Error]', err.message);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
    details: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`\n🚀 Backend running on http://localhost:${PORT}`);
  console.log(`📡 Groq API:  ${process.env.GROQ_API_KEY ? '✅ Connected' : '❌ Missing key'}`);
  console.log(`📱 SMS:       ${process.env.FAST2SMS_API_KEY ? '✅ Fast2SMS' : process.env.TEXTBELT_API_KEY ? '✅ Textbelt' : '❌ Not configured'}`);
  console.log(`📧 Email:     ${process.env.EMAIL_USER ? '✅ Gmail SMTP' : '❌ Not configured'}`);
  console.log(`📞 Call:      ${process.env.TWILIO_ACCOUNT_SID ? '✅ Twilio' : '❌ Not configured'}\n`);
});
