const express = require('express');
const router  = express.Router();
const { chatCompletion } = require('../services/groqService');

// POST /api/chat
// Body: { messages, language, region, agentMode }
router.post('/', async (req, res, next) => {
  try {
    const { messages, language, region, agentMode } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'messages array is required' });
    }

    const reply = await chatCompletion({
      messages,
      language: language || 'English',
      region:   region   || 'US',
      agentMode: agentMode || 'chat',
    });

    res.json({ reply, timestamp: Date.now() });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
