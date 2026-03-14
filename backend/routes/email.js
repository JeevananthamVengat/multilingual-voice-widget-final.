const express = require('express');
const router  = express.Router();
const { sendEmail, verifyConnection } = require('../services/emailService');
const { chatCompletion } = require('../services/groqService');

// POST /api/email/send
router.post('/send', async (req, res, next) => {
  try {
    const { to, subject, body, cc, language, region, aiCompose, prompt } = req.body;
    if (!to) return res.status(400).json({ error: 'to (recipient email) is required' });

    let emailSubject = subject;
    let emailBody    = body;

    if (aiCompose && prompt) {
      const raw = await chatCompletion({
        messages:  [{ role: 'user', content: prompt }],
        language:  language || 'English',
        region:    region   || 'Standard',
        agentMode: 'email',
      });
      try {
        const parsed = JSON.parse(raw);
        emailSubject = parsed.subject || subject || 'Message from Voice Widget';
        emailBody    = parsed.body    || raw;
      } catch {
        // If not JSON, use raw as body
        emailBody    = raw;
        emailSubject = subject || 'Message from Voice Widget AI';
      }
    }

    if (!emailBody) return res.status(400).json({ error: 'body or prompt is required' });

    const result = await sendEmail({ to, subject: emailSubject, body: emailBody, cc });
    res.json({ success: true, to, subject: emailSubject, messageId: result.messageId });
  } catch (err) {
    next(err);
  }
});

// POST /api/email/compose  (AI only, no send)
router.post('/compose', async (req, res, next) => {
  try {
    const { prompt, language, region } = req.body;
    if (!prompt) return res.status(400).json({ error: 'prompt is required' });

    const raw = await chatCompletion({
      messages:  [{ role: 'user', content: prompt }],
      language:  language || 'English',
      region:    region   || 'Standard',
      agentMode: 'email',
    });

    try {
      const parsed = JSON.parse(raw);
      res.json({ subject: parsed.subject, body: parsed.body });
    } catch {
      res.json({ subject: 'Composed Email', body: raw });
    }
  } catch (err) {
    next(err);
  }
});

// GET /api/email/verify  (test SMTP connection)
router.get('/verify', async (req, res, next) => {
  try {
    await verifyConnection();
    res.json({ success: true, user: process.env.EMAIL_USER });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
