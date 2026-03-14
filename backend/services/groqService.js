const Groq = require('groq-sdk');
const fs   = require('fs');
const path = require('path');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const SYSTEM_PROMPTS = {
  chat: (lang, region) =>
    `You are a helpful multilingual AI assistant. The user is communicating in ${lang} (${region} dialect/region).
Always respond in the SAME language and dialect the user writes/speaks in.
Be concise, natural, and conversational. Match the regional vocabulary and style of ${region} ${lang}.
If the user writes in Tamil (Malaysian), respond in Malaysian Tamil style. If Indian Tamil, respond in Indian Tamil style. And so on.`,

  voice: (lang, region) =>
    `You are a voice AI assistant speaking in ${lang} (${region} accent/dialect).
Keep all responses SHORT (1-3 sentences) since they will be spoken aloud via text-to-speech.
Respond ONLY in ${lang}. Use simple, clear language suited for spoken ${region} ${lang}.`,

  sms: (lang) =>
    `You are an SMS assistant. Compose clear, concise SMS messages in ${lang}.
Keep messages under 160 characters unless absolutely necessary. Be direct and helpful.`,

  email: (lang) =>
    `You are an email assistant that helps compose professional emails in ${lang}.
Generate complete, well-structured emails with subject line and body.
Format your response as JSON: { "subject": "...", "body": "..." }`,

  call: (lang) =>
    `You are a voice call script assistant communicating in ${lang}.
Generate natural, conversational call scripts that are clear when spoken aloud.
Keep sentences short and pronounceable.`,
};

async function chatCompletion({ messages, language, region, agentMode = 'chat' }) {
  const systemPrompt = (SYSTEM_PROMPTS[agentMode] || SYSTEM_PROMPTS.chat)(language, region);

  const response = await groq.chat.completions.create({
    model:       process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
    messages:    [{ role: 'system', content: systemPrompt }, ...messages],
    temperature: agentMode === 'voice' ? 0.7 : 0.8,
    max_tokens:  agentMode === 'voice' ? 150 : 1024,
  });

  return response.choices[0]?.message?.content || '';
}

async function transcribeAudio(audioBuffer, mimeType, languageCode) {
  const ext     = mimeType.includes('webm') ? 'webm' : mimeType.includes('ogg') ? 'ogg' : 'wav';
  const tmpPath = path.join('/tmp', `audio_${Date.now()}.${ext}`);
  fs.writeFileSync(tmpPath, audioBuffer);

  try {
    const transcription = await groq.audio.transcriptions.create({
      file:            fs.createReadStream(tmpPath),
      model:           process.env.GROQ_WHISPER_MODEL || 'whisper-large-v3',
      language:        languageCode || undefined,
      response_format: 'json',
    });
    return transcription.text || '';
  } finally {
    fs.unlink(tmpPath, () => {});
  }
}

module.exports = { chatCompletion, transcribeAudio };
