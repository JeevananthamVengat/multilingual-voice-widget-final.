const nodemailer = require('nodemailer');

// ─── Gmail SMTP Transporter (Free) ───────────────────────────
// Requires Gmail App Password (not regular password)
// Setup: Gmail → Settings → Security → 2FA ON → App Passwords → Mail
function createTransporter() {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_APP_PASSWORD) {
    throw new Error('EMAIL_USER / EMAIL_APP_PASSWORD not configured in .env');
  }
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_APP_PASSWORD,
    },
  });
}

// ─── Send Email ───────────────────────────────────────────────
async function sendEmail({ to, subject, body, html, cc, replyTo }) {
  const transporter = createTransporter();

  const info = await transporter.sendMail({
    from:    `"${process.env.EMAIL_FROM_NAME || 'Voice Widget AI'}" <${process.env.EMAIL_USER}>`,
    to,
    cc:      cc || undefined,
    replyTo: replyTo || undefined,
    subject,
    text:    body,
    html:    html || body.replace(/\n/g, '<br>'),
  });

  return { messageId: info.messageId, accepted: info.accepted };
}

// ─── Verify SMTP connection ───────────────────────────────────
async function verifyConnection() {
  const transporter = createTransporter();
  await transporter.verify();
  return true;
}

module.exports = { sendEmail, verifyConnection };
