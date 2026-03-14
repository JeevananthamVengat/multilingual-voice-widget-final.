/**
 * Microsoft Edge TTS Service
 * Uses the free Edge Read Aloud API — no API key needed.
 * Supports 300+ neural voices across 100+ languages including all Indian languages.
 *
 * Tamil IN/LK/MY/SG, Hindi, Telugu, Kannada, Malayalam, Marathi, Gujarati, Punjabi
 * all have dedicated male + female neural voices.
 */

const WebSocket = require('ws');
const crypto    = require('crypto');

const TRUSTED_TOKEN = '6A5AA1D4EAFF4E9FB37E23D68491D6F4';
const VOICES_URL    = `https://speech.platform.bing.com/consumer/speech/synthesize/readaloud/voices/list?trustedclienttoken=${TRUSTED_TOKEN}`;
const WSS_URL       = `wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1?trustedclienttoken=${TRUSTED_TOKEN}&Retry-After=200`;

// ─── Complete voice map: region → { female, male } ──────────────
const VOICE_MAP = {
  // Tamil
  'ta-IN': { female: 'ta-IN-PallaviNeural',   male: 'ta-IN-ValluvarNeural'  },
  'ta-LK': { female: 'ta-LK-SaranyaNeural',   male: 'ta-LK-KumarNeural'    },
  'ta-MY': { female: 'ta-MY-SuryaNeural',     male: 'ta-MY-KarthikNeural'  },
  'ta-SG': { female: 'ta-SG-VenbaNeural',     male: 'ta-SG-AnbuNeural'     },

  // Hindi
  'hi-IN': { female: 'hi-IN-SwaraNeural',     male: 'hi-IN-MadhurNeural'   },

  // Telugu
  'te-IN': { female: 'te-IN-ShrutiNeural',    male: 'te-IN-MohanNeural'    },

  // Kannada
  'kn-IN': { female: 'kn-IN-SapnaNeural',     male: 'kn-IN-GaganNeural'    },

  // Malayalam
  'ml-IN': { female: 'ml-IN-SobhanaNeural',   male: 'ml-IN-MidhunNeural'   },

  // Marathi
  'mr-IN': { female: 'mr-IN-AarohiNeural',    male: 'mr-IN-ManoharNeural'  },

  // Gujarati
  'gu-IN': { female: 'gu-IN-DhwaniNeural',    male: 'gu-IN-NiranjanNeural' },

  // Punjabi
  'pa-IN': { female: 'pa-IN-VaaniNeural',     male: 'pa-IN-OjaswNeural'    },

  // Bengali
  'bn-IN': { female: 'bn-IN-TanishaaNeural',  male: 'bn-IN-BashkarNeural'  },
  'bn-BD': { female: 'bn-BD-NabanitaNeural',  male: 'bn-BD-PradeepNeural'  },

  // English variants
  'en-US': { female: 'en-US-JennyNeural',     male: 'en-US-GuyNeural'      },
  'en-IN': { female: 'en-IN-NeerjaNeural',    male: 'en-IN-PrabhatNeural'  },
  'en-GB': { female: 'en-GB-SoniaNeural',     male: 'en-GB-RyanNeural'     },
  'en-AU': { female: 'en-AU-NatashaNeural',   male: 'en-AU-WilliamNeural'  },
  'en-CA': { female: 'en-CA-ClaraNeural',     male: 'en-CA-LiamNeural'     },

  // Spanish
  'es-ES': { female: 'es-ES-ElviraNeural',    male: 'es-ES-AlvaroNeural'   },
  'es-MX': { female: 'es-MX-DaliaNeural',     male: 'es-MX-JorgeNeural'    },
  'es-US': { female: 'es-US-PalomaNeural',    male: 'es-US-AlonsoNeural'   },

  // French
  'fr-FR': { female: 'fr-FR-DeniseNeural',    male: 'fr-FR-HenriNeural'    },
  'fr-CA': { female: 'fr-CA-SylvieNeural',    male: 'fr-CA-AntoineNeural'  },

  // Arabic
  'ar-SA': { female: 'ar-SA-ZariyahNeural',   male: 'ar-SA-HamedNeural'    },
  'ar-AE': { female: 'ar-AE-FatimaNeural',    male: 'ar-AE-HamdanNeural'   },
  'ar-EG': { female: 'ar-EG-SalmaNeural',     male: 'ar-EG-ShakirNeural'   },

  // Chinese
  'zh-CN': { female: 'zh-CN-XiaoxiaoNeural',  male: 'zh-CN-YunxiNeural'    },
  'zh-TW': { female: 'zh-TW-HsiaoChenNeural', male: 'zh-TW-YunJheNeural'   },

  // Japanese
  'ja-JP': { female: 'ja-JP-NanamiNeural',    male: 'ja-JP-KeitaNeural'    },

  // Korean
  'ko-KR': { female: 'ko-KR-SunHiNeural',     male: 'ko-KR-InJoonNeural'   },

  // German
  'de-DE': { female: 'de-DE-KatjaNeural',     male: 'de-DE-ConradNeural'   },

  // Portuguese
  'pt-BR': { female: 'pt-BR-FranciscaNeural', male: 'pt-BR-AntonioNeural'  },
  'pt-PT': { female: 'pt-PT-RaquelNeural',    male: 'pt-PT-DuarteNeural'   },
};

// ─── Get voice name for region+gender ───────────────────────────
function getVoiceName(regionCode, gender = 'female') {
  const map = VOICE_MAP[regionCode];
  if (map) return map[gender] || map.female;

  // Fallback: try just the language part
  const lang = regionCode.split('-')[0];
  const fallbackKey = Object.keys(VOICE_MAP).find((k) => k.startsWith(lang));
  if (fallbackKey) {
    const fb = VOICE_MAP[fallbackKey];
    return fb[gender] || fb.female;
  }

  return gender === 'female' ? 'en-US-JennyNeural' : 'en-US-GuyNeural';
}

// ─── Synthesize speech using Edge TTS WebSocket ──────────────────
function synthesize(text, voiceName, rate = 0, pitch = 0, volume = 0) {
  return new Promise((resolve, reject) => {
    const reqId   = crypto.randomUUID().replace(/-/g, '');
    const chunks  = [];
    let metaDone  = false;

    const ws = new WebSocket(WSS_URL, {
      headers: {
        'Pragma':          'no-cache',
        'Cache-Control':   'no-cache',
        'Accept-Encoding': 'gzip, deflate, br',
        'Accept-Language': 'en-US,en;q=0.9',
        'User-Agent':      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Edg/120.0.0.0',
      },
    });

    const timeout = setTimeout(() => {
      ws.terminate();
      reject(new Error('Edge TTS timeout'));
    }, 30000);

    ws.on('open', () => {
      // Send speech config
      ws.send(`X-Timestamp:${new Date().toISOString()}\r\nContent-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n{"context":{"synthesis":{"audio":{"metadataoptions":{"sentenceBoundaryEnabled":"false","wordBoundaryEnabled":"true"},"outputFormat":"audio-24khz-48kbitrate-mono-mp3"}}}}`);

      // Send SSML
      const rateStr   = rate   >= 0 ? `+${rate}%`   : `${rate}%`;
      const pitchStr  = pitch  >= 0 ? `+${pitch}Hz`  : `${pitch}Hz`;
      const volumeStr = volume >= 0 ? `+${volume}%`  : `${volume}%`;

      const ssml = `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='${voiceName.slice(0, 5)}'>`
        + `<voice name='${voiceName}'>`
        + `<prosody rate='${rateStr}' pitch='${pitchStr}' volume='${volumeStr}'>`
        + escapeXml(text)
        + `</prosody></voice></speak>`;

      ws.send(
        `X-RequestId:${reqId}\r\nContent-Type:application/ssml+xml\r\n`
        + `X-Timestamp:${new Date().toISOString()}Z\r\nPath:ssml\r\n\r\n`
        + ssml
      );
    });

    ws.on('message', (data, isBinary) => {
      if (isBinary) {
        // Audio chunk — skip the header (find \r\n\r\n separator)
        const idx = data.indexOf(Buffer.from('\r\n\r\n'));
        if (idx !== -1) chunks.push(data.slice(idx + 4));
        return;
      }
      const msg = data.toString();
      if (msg.includes('Path:turn.end')) {
        clearTimeout(timeout);
        ws.close();
        resolve(Buffer.concat(chunks));
      }
    });

    ws.on('error', (err) => {
      clearTimeout(timeout);
      reject(err);
    });

    ws.on('close', () => {
      clearTimeout(timeout);
      if (chunks.length) resolve(Buffer.concat(chunks));
    });
  });
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// ─── Public API ──────────────────────────────────────────────────
async function tts({ text, regionCode, gender = 'female', rate = -5, pitch = 0 }) {
  const voiceName = getVoiceName(regionCode, gender);
  const audio     = await synthesize(text, voiceName, rate, pitch);
  return { audio, voiceName, mimeType: 'audio/mpeg' };
}

module.exports = { tts, getVoiceName, VOICE_MAP };
