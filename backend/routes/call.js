const express = require('express');
const router  = express.Router();
const { makeCall } = require('../services/callService');
const { chatCompletion } = require('../services/groqService');

// POST /api/call/make
// Body: { to, message, language, aiCompose, prompt }
router.post('/make', async (req, res, next) => {
  try {
    const { to, message, language, region, aiCompose, prompt } = req.body;
    if (!to) return res.status(400).json({ error: 'to (phone number) is required' });

    let callMessage = message;

    if (aiCompose && prompt) {
      callMessage = await chatCompletion({
        messages:  [{ role: 'user', content: prompt }],
        language:  language || 'English',
        region:    region   || 'Standard',
        agentMode: 'call',
      });
    }

    if (!callMessage) return res.status(400).json({ error: 'message or prompt required' });

    const langCode = req.body.languageCode || 'en';
    const result = await makeCall({ to, message: callMessage, language: langCode });
    res.json({ success: true, ...result, message: callMessage });
  } catch (err) {
    next(err);
  }
});

// POST /api/call/script  (AI compose call script only)
router.post('/script', async (req, res, next) => {
  try {
    const { prompt, language, region } = req.body;
    if (!prompt) return res.status(400).json({ error: 'prompt is required' });

    const script = await chatCompletion({
      messages:  [{ role: 'user', content: prompt }],
      language:  language || 'English',
      region:    region   || 'Standard',
      agentMode: 'call',
    });
    res.json({ script });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
