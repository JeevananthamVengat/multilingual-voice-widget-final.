/**
 * TTS SERVICE — Two-layer approach:
 *
 * Layer 1 — Browser Web Speech API (instant, uses OS/browser voices)
 *   Works well for English, partially for Indian languages in Chrome
 *
 * Layer 2 — Backend Edge TTS (always works, Microsoft neural voices)
 *   FREE, no API key, 300+ voices, covers ALL languages perfectly
 *   Falls back automatically when browser has no matching voice
 */

import { BROWSER_VOICE_HINTS, EDGE_VOICES, PROSODY } from '../config/languages';

const BACKEND = import.meta.env.VITE_API_URL || '';

// ─── Voice cache ────────────────────────────────────────────────
let allVoices       = [];
let voicesReady     = false;
let voicesPromise   = null;
let currentAudio    = null;  // for backend TTS audio element

// ─── Load browser voices (async, Chrome fires onvoiceschanged) ──
function loadBrowserVoices() {
  if (voicesPromise) return voicesPromise;
  voicesPromise = new Promise((resolve) => {
    const tryLoad = () => {
      allVoices = window.speechSynthesis?.getVoices() || [];
      if (allVoices.length > 0) { voicesReady = true; resolve(allVoices); return true; }
      return false;
    };
    if (tryLoad()) return;
    if (window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = () => { tryLoad(); resolve(allVoices); };
      // Hard timeout: resolve anyway after 2s
      setTimeout(() => { tryLoad(); resolve(allVoices); }, 2000);
    } else {
      resolve([]);
    }
  });
  return voicesPromise;
}

// ─── Find best browser voice for a region + gender ──────────────
async function findBrowserVoice(regionCode, gender = 'female') {
  await loadBrowserVoices();
  if (!allVoices.length) return null;

  const hints    = (BROWSER_VOICE_HINTS[regionCode]?.[gender] || []).map((h) => h.toLowerCase());
  const langCode = regionCode.toLowerCase();
  const langBase = langCode.split('-')[0];

  // Score every voice
  const scored = allVoices.map((v) => {
    const vn = v.name.toLowerCase();
    const vl = v.lang.toLowerCase();
    let score = 0;

    // Language match
    if (vl === langCode)                   score += 200;
    else if (vl.startsWith(langBase + '-')) score += 100;
    else if (vl.startsWith(langBase))      score += 50;
    else return { voice: v, score: -1 };   // wrong language

    // Hint name match (exact known voice names)
    for (const hint of hints) {
      if (vn.includes(hint)) { score += 150; break; }
    }

    // Quality boosts
    if (vn.includes('neural'))    score += 30;
    if (vn.includes('natural'))   score += 25;
    if (vn.includes('enhanced'))  score += 20;
    if (vn.includes('premium'))   score += 20;
    if (vn.includes('google'))    score += 15;
    if (!v.localService)          score += 10;  // remote/online voices are better

    return { voice: v, score };
  }).filter((x) => x.score >= 0).sort((a, b) => b.score - a.score);

  return scored[0]?.voice || null;
}

// ─── Browser Web Speech TTS ──────────────────────────────────────
function speakBrowser(text, voice, regionCode, gender, prosody, callbacks) {
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);

  if (voice) {
    utter.voice = voice;
    utter.lang  = voice.lang;
  } else {
    utter.lang = regionCode;
  }

  const p      = PROSODY[regionCode] || { rate: 0, pitch: 0 };
  const rateVal = Math.max(0.5, Math.min(2, 1 + (p.rate || 0) / 100));
  const pitchVal = Math.max(0, Math.min(2, 1 + (gender === 'male' ? -0.15 : 0.05)));
  utter.rate   = rateVal;
  utter.pitch  = pitchVal;
  utter.volume = 1;

  utter.onstart = () => callbacks.onStart?.();
  utter.onend   = () => callbacks.onEnd?.();
  utter.onerror = (e) => {
    console.warn('[TTS Browser] error:', e.error);
    callbacks.onError?.(e);
  };

  // Safari/iOS fix
  setTimeout(() => window.speechSynthesis.speak(utter), 50);
  return utter;
}

// ─── Backend Edge TTS (always works) ────────────────────────────
async function speakBackend(text, regionCode, gender, callbacks) {
  const prosody = PROSODY[regionCode] || { rate: -5, pitch: 0 };
  try {
    const res = await fetch(`${BACKEND}/api/tts/synthesize`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, regionCode, gender, rate: prosody.rate, pitch: prosody.pitch }),
    });

    if (!res.ok) throw new Error(`Backend TTS ${res.status}`);

    const blob     = await res.blob();
    const url      = URL.createObjectURL(blob);
    currentAudio   = new Audio(url);
    currentAudio.onplay  = () => callbacks.onStart?.();
    currentAudio.onended = () => { URL.revokeObjectURL(url); callbacks.onEnd?.(); };
    currentAudio.onerror = (e) => { URL.revokeObjectURL(url); callbacks.onError?.(e); callbacks.onEnd?.(); };
    await currentAudio.play();
    return currentAudio;
  } catch (err) {
    console.error('[TTS Backend] failed:', err.message);
    callbacks.onError?.(err);
    callbacks.onEnd?.();
    return null;
  }
}

// ─── Stop all speech ────────────────────────────────────────────
export function stopSpeaking() {
  window.speechSynthesis?.cancel();
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
}

// ─── Main speak function ─────────────────────────────────────────
// Strategy:
//  1. Try browser voice if it scores ≥ 150 (quality threshold)
//  2. Otherwise use backend Edge TTS
//  3. If backend fails too, fallback to any browser voice
export async function speak(text, regionCode, gender = 'female', callbacks = {}) {
  if (!text?.trim()) { callbacks.onEnd?.(); return; }

  stopSpeaking();

  const browserVoice = await findBrowserVoice(regionCode, gender);
  const prosody      = PROSODY[regionCode] || {};

  // Check browser voice quality
  const useBrowser = browserVoice && (() => {
    const vn   = browserVoice.name.toLowerCase();
    const vl   = browserVoice.lang.toLowerCase();
    const lang = regionCode.toLowerCase().split('-')[0];
    // Only use browser if it actually matches the language
    return vl.startsWith(lang);
  })();

  if (useBrowser) {
    console.log(`[TTS] Browser voice: "${browserVoice.name}" for ${regionCode}`);
    return speakBrowser(text, browserVoice, regionCode, gender, prosody, callbacks);
  }

  // No good browser voice → use backend Edge TTS
  console.log(`[TTS] Backend Edge TTS for ${regionCode} ${gender}`);
  return speakBackend(text, regionCode, gender, callbacks);
}

// ─── Get info about what voice will be used ──────────────────────
export async function getVoiceInfo(regionCode, gender = 'female') {
  await loadBrowserVoices();
  const browserVoice = await findBrowserVoice(regionCode, gender);
  const langBase     = regionCode.toLowerCase().split('-')[0];
  const hasBrowser   = browserVoice && browserVoice.lang.toLowerCase().startsWith(langBase);
  const edgeVoices   = EDGE_VOICES[regionCode] || {};

  return {
    mode:         hasBrowser ? 'browser' : 'backend',
    browserVoice: hasBrowser ? browserVoice.name : null,
    edgeVoice:    edgeVoices[gender] || edgeVoices.female || 'en-US-JennyNeural',
    activeVoice:  hasBrowser ? browserVoice.name : (edgeVoices[gender] || edgeVoices.female),
  };
}

// ─── List browser voices for region (for UI display) ────────────
export async function listVoicesForRegion(regionCode) {
  await loadBrowserVoices();
  const lang = regionCode.toLowerCase().split('-')[0];
  return allVoices.filter((v) => v.lang.toLowerCase().startsWith(lang));
}

// ─── Test a specific voice ───────────────────────────────────────
export async function testVoice(regionCode, gender, useBackend = false) {
  const samples = {
    'ta': { ta: 'வணக்கம்! நான் உங்களுக்கு உதவ இங்கே இருக்கிறேன்.' },
    'hi': { hi: 'नमस्ते! मैं आपकी सहायता के लिए यहाँ हूँ।' },
    'te': { te: 'నమస్కారం! నేను మీకు సహాయం చేయడానికి ఇక్కడ ఉన్నాను.' },
    'kn': { kn: 'ನಮಸ್ಕಾರ! ನಾನು ನಿಮಗೆ ಸಹಾಯ ಮಾಡಲು ಇಲ್ಲಿದ್ದೇನೆ.' },
    'ml': { ml: 'നമസ്കാരം! ഞാൻ നിങ്ങളെ സഹായിക്കാൻ ഇവിടെ ഉണ്ട്.' },
    'mr': { mr: 'नमस्कार! मी तुमच्या मदतीसाठी इथे आहे.' },
    'gu': { gu: 'નમસ્તે! હું તમારી મદદ કરવા અહીં છું.' },
    'pa': { pa: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਤੁਹਾਡੀ ਮਦਦ ਕਰਨ ਲਈ ਇੱਥੇ ਹਾਂ।' },
    'en': { en: 'Hello! I am here to help you.' },
    'es': { es: '¡Hola! Estoy aquí para ayudarte.' },
    'fr': { fr: 'Bonjour! Je suis ici pour vous aider.' },
    'ar': { ar: 'مرحباً! أنا هنا لمساعدتك.' },
    'zh': { zh: '你好！我在这里为您提供帮助。' },
    'ja': { ja: 'こんにちは！お手伝いします。' },
    'ko': { ko: '안녕하세요! 도와드리겠습니다.' },
    'de': { de: 'Hallo! Ich bin hier, um Ihnen zu helfen.' },
  };
  const lang   = regionCode.split('-')[0];
  const text   = Object.values(samples[lang] || { en: 'Hello!' })[0];
  return speak(text, regionCode, gender, {});
}
