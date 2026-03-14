const express = require('express');
const router  = express.Router();
const { tts, getVoiceName, VOICE_MAP } = require('../services/edgeTTSService');

// POST /api/tts/synthesize
// Body: { text, regionCode, gender }
// Returns: audio/mpeg binary
router.post('/synthesize', async (req, res, next) => {
  try {
    const { text, regionCode = 'en-US', gender = 'female', rate = -5, pitch = 0 } = req.body;
    if (!text?.trim()) return res.status(400).json({ error: 'text is required' });
    if (text.length > 3000) return res.status(400).json({ error: 'text too long (max 3000 chars)' });

    const { audio, voiceName, mimeType } = await tts({ text, regionCode, gender, rate, pitch });

    res.set({
      'Content-Type':        mimeType,
      'Content-Length':      audio.length,
      'X-Voice-Name':        voiceName,
      'X-Region-Code':       regionCode,
      'Cache-Control':       'no-store',
    });
    res.send(audio);
  } catch (err) {
    console.error('[TTS Error]', err.message);
    next(err);
  }
});

// GET /api/tts/voices  — list all available voices by region
router.get('/voices', (req, res) => {
  const voices = Object.entries(VOICE_MAP).map(([region, v]) => ({
    region,
    female: v.female,
    male:   v.male,
  }));
  res.json({ voices, total: voices.length });
});

// GET /api/tts/voice?region=ta-IN&gender=female
router.get('/voice', (req, res) => {
  const { region = 'en-US', gender = 'female' } = req.query;
  res.json({ voice: getVoiceName(region, gender) });
});

module.exports = router;
