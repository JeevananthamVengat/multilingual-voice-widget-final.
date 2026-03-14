let twilioClient = null;

function getClient() {
  if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) {
    throw new Error('Twilio credentials (TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN) not configured');
  }
  if (!twilioClient) {
    const twilio = require('twilio');
    twilioClient  = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  }
  return twilioClient;
}

// ─── Outbound Voice Call with TTS message ────────────────────
// Twilio will read `message` aloud using TTS when the call is answered
async function makeCall({ to, message, language = 'en', voice = 'alice' }) {
  const client = getClient();
  const from   = process.env.TWILIO_PHONE_NUMBER;
  if (!from) throw new Error('TWILIO_PHONE_NUMBER not configured');

  // Map language to Twilio TTS voice
  const voiceMap = {
    'ta': 'Polly.Aditi',     // Hindi/Indian (Tamil not directly in Twilio Polly)
    'hi': 'Polly.Aditi',     // Indian English (closest to Hindi)
    'en': 'Polly.Joanna',    // US English Female
    'te': 'Polly.Aditi',
    'kn': 'Polly.Aditi',
    'ml': 'Polly.Aditi',
    'fr': 'Polly.Celine',
    'es': 'Polly.Penelope',
    'de': 'Polly.Marlene',
    'ja': 'Polly.Mizuki',
    'zh': 'Polly.Zhiyu',
    'ar': 'Polly.Zeina',
  };

  const twilioVoice = voiceMap[language] || 'alice';

  // TwiML to speak message
  const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="${twilioVoice}" language="${language}-IN">${escapeXml(message)}</Say>
  <Pause length="2"/>
  <Say voice="${twilioVoice}">This call was made by the Multilingual Voice Widget AI Agent. Goodbye.</Say>
</Response>`;

  const call = await client.calls.create({
    from,
    to,
    twiml,
  });

  return { sid: call.sid, status: call.status, to: call.to };
}

// ─── Send SMS via Twilio (alternative to Fast2SMS) ───────────
async function sendTwilioSMS({ to, message }) {
  const client = getClient();
  const msg = await client.messages.create({
    from: process.env.TWILIO_PHONE_NUMBER,
    to,
    body: message,
  });
  return { sid: msg.sid, status: msg.status };
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g,  '&amp;')
    .replace(/</g,  '&lt;')
    .replace(/>/g,  '&gt;')
    .replace(/"/g,  '&quot;')
    .replace(/'/g,  '&apos;');
}

module.exports = { makeCall, sendTwilioSMS };
