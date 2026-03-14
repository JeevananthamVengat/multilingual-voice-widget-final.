const axios = require('axios');

// ─── Fast2SMS (India-focused, 100 free SMS/day) ──────────────
// Docs: https://www.fast2sms.com/docs/transactional
async function sendFast2SMS(to, message) {
  if (!process.env.FAST2SMS_API_KEY) throw new Error('FAST2SMS_API_KEY not configured');

  const response = await axios.post(
    'https://www.fast2sms.com/dev/bulkV2',
    { route: 'q', message, flash: '0', numbers: to },
    {
      headers: {
        authorization: process.env.FAST2SMS_API_KEY,
        'Content-Type': 'application/json',
      },
    }
  );
  return response.data;
}

// ─── Textbelt (Free 1/day international, key='textbelt') ─────
// Docs: https://textbelt.com/
async function sendTextbelt(to, message) {
  const key = process.env.TEXTBELT_API_KEY || 'textbelt';
  const response = await axios.post('https://textbelt.com/text', {
    phone: to,
    message,
    key,
  });
  if (!response.data.success) {
    throw new Error(response.data.error || 'Textbelt send failed');
  }
  return response.data;
}

// ─── Auto-select provider based on phone number ──────────────
async function sendSMS(to, message) {
  const phone = to.replace(/\D/g, '');
  const isIndian = phone.startsWith('91') || (phone.length === 10 && !phone.startsWith('1'));

  if (isIndian && process.env.FAST2SMS_API_KEY) {
    const number = phone.startsWith('91') ? phone.slice(2) : phone;
    return sendFast2SMS(number, message);
  }

  // International fallback → Textbelt
  const intlNum = to.startsWith('+') ? to : `+${phone}`;
  return sendTextbelt(intlNum, message);
}

module.exports = { sendSMS, sendFast2SMS, sendTextbelt };
