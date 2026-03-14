const express = require('express');
const multer  = require('multer');
const router  = express.Router();
const { transcribeAudio } = require('../services/groqService');

const upload = multer({
  storage: multer.memoryStorage(),
  limits:  { fileSize: 25 * 1024 * 1024 }, // 25 MB Groq limit
});

// POST /api/transcribe
// FormData: audio (file), language (string, e.g. 'ta')
router.post('/', upload.single('audio'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'audio file is required' });

    const language = req.body.language || '';
    const mimeType = req.file.mimetype;

    const transcript = await transcribeAudio(req.file.buffer, mimeType, language);
    res.json({ transcript, language, timestamp: Date.now() });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
