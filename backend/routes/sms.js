const express = require('express');
const router  = express.Router();
const { sendSMS } = require('../services/smsService');
const { chatCompletion } = require('../services/groqService');

// POST /api/sms/send
// Body: { to, message, language, aiCompose }
router.post('/send', async (req, res, next) => {
  try {
    const { to, message, language, region, aiCompose } = req.body;
    if (!to) return res.status(400).json({ error: 'Recipient phone number (to) is required' });

    let finalMessage = message;

    // If AI compose mode, generate message via Groq
    if (aiCompose && req.body.prompt) {
      finalMessage = await chatCompletion({
        messages:  [{ role: 'user', content: req.body.prompt }],
        language:  language || 'English',
        region:    region   || 'Standard',
        agentMode: 'sms',
      });
      // Trim to 160 chars if needed
      if (finalMessage.length > 320) finalMessage = finalMessage.slice(0, 317) + '...';
    }

    if (!finalMessage) return res.status(400).json({ error: 'message or prompt is required' });

    const result = await sendSMS(to, finalMessage);
    res.json({ success: true, to, message: finalMessage, provider: result });
  } catch (err) {
    next(err);
  }
});

// POST /api/sms/compose  (AI compose only, no send)
router.post('/compose', async (req, res, next) => {
  try {
    const { prompt, language, region } = req.body;
    if (!prompt) return res.status(400).json({ error: 'prompt is required' });

    const message = await chatCompletion({
      messages:  [{ role: 'user', content: prompt }],
      language:  language || 'English',
      region:    region   || 'Standard',
      agentMode: 'sms',
    });

    res.json({ message: message.trim() });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
