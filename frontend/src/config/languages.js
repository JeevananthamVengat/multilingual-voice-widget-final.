/**
 * LANGUAGE CONFIGURATION
 * Each region has: exact Edge TTS voice names (female/male),
 * Web Speech API lang codes, rate/pitch tuning, and browser voice hints.
 */

// ─── Edge TTS neural voices per region ───────────────────────────
// These are the free Microsoft Edge neural voices (no API key needed)
export const EDGE_VOICES = {
  'ta-IN': { female: 'ta-IN-PallaviNeural',   male: 'ta-IN-ValluvarNeural'  },
  'ta-LK': { female: 'ta-LK-SaranyaNeural',   male: 'ta-LK-KumarNeural'    },
  'ta-MY': { female: 'ta-MY-SuryaNeural',     male: 'ta-MY-KarthikNeural'  },
  'ta-SG': { female: 'ta-SG-VenbaNeural',     male: 'ta-SG-AnbuNeural'     },
  'hi-IN': { female: 'hi-IN-SwaraNeural',     male: 'hi-IN-MadhurNeural'   },
  'te-IN': { female: 'te-IN-ShrutiNeural',    male: 'te-IN-MohanNeural'    },
  'kn-IN': { female: 'kn-IN-SapnaNeural',     male: 'kn-IN-GaganNeural'    },
  'ml-IN': { female: 'ml-IN-SobhanaNeural',   male: 'ml-IN-MidhunNeural'   },
  'mr-IN': { female: 'mr-IN-AarohiNeural',    male: 'mr-IN-ManoharNeural'  },
  'gu-IN': { female: 'gu-IN-DhwaniNeural',    male: 'gu-IN-NiranjanNeural' },
  'pa-IN': { female: 'pa-IN-VaaniNeural',     male: 'pa-IN-OjaswNeural'    },
  'bn-IN': { female: 'bn-IN-TanishaaNeural',  male: 'bn-IN-BashkarNeural'  },
  'en-US': { female: 'en-US-JennyNeural',     male: 'en-US-GuyNeural'      },
  'en-IN': { female: 'en-IN-NeerjaNeural',    male: 'en-IN-PrabhatNeural'  },
  'en-GB': { female: 'en-GB-SoniaNeural',     male: 'en-GB-RyanNeural'     },
  'en-AU': { female: 'en-AU-NatashaNeural',   male: 'en-AU-WilliamNeural'  },
  'en-CA': { female: 'en-CA-ClaraNeural',     male: 'en-CA-LiamNeural'     },
  'es-ES': { female: 'es-ES-ElviraNeural',    male: 'es-ES-AlvaroNeural'   },
  'es-MX': { female: 'es-MX-DaliaNeural',     male: 'es-MX-JorgeNeural'    },
  'es-US': { female: 'es-US-PalomaNeural',    male: 'es-US-AlonsoNeural'   },
  'fr-FR': { female: 'fr-FR-DeniseNeural',    male: 'fr-FR-HenriNeural'    },
  'fr-CA': { female: 'fr-CA-SylvieNeural',    male: 'fr-CA-AntoineNeural'  },
  'ar-SA': { female: 'ar-SA-ZariyahNeural',   male: 'ar-SA-HamedNeural'    },
  'ar-AE': { female: 'ar-AE-FatimaNeural',    male: 'ar-AE-HamdanNeural'   },
  'ar-EG': { female: 'ar-EG-SalmaNeural',     male: 'ar-EG-ShakirNeural'   },
  'zh-CN': { female: 'zh-CN-XiaoxiaoNeural',  male: 'zh-CN-YunxiNeural'    },
  'zh-TW': { female: 'zh-TW-HsiaoChenNeural', male: 'zh-TW-YunJheNeural'   },
  'ja-JP': { female: 'ja-JP-NanamiNeural',    male: 'ja-JP-KeitaNeural'    },
  'ko-KR': { female: 'ko-KR-SunHiNeural',     male: 'ko-KR-InJoonNeural'   },
  'de-DE': { female: 'de-DE-KatjaNeural',     male: 'de-DE-ConradNeural'   },
  'pt-BR': { female: 'pt-BR-FranciscaNeural', male: 'pt-BR-AntonioNeural'  },
};

// ─── Prosody tuning per region (rate%, pitch Hz) ─────────────────
export const PROSODY = {
  'ta-IN': { rate: -8,  pitch: 0  },
  'ta-LK': { rate: -12, pitch: -2 },
  'ta-MY': { rate: -5,  pitch: 2  },
  'ta-SG': { rate: -5,  pitch: 0  },
  'hi-IN': { rate: -5,  pitch: 0  },
  'te-IN': { rate: -5,  pitch: 0  },
  'kn-IN': { rate: -5,  pitch: 0  },
  'ml-IN': { rate: -5,  pitch: 0  },
  'mr-IN': { rate: -5,  pitch: 0  },
  'gu-IN': { rate: -5,  pitch: 0  },
  'pa-IN': { rate: -5,  pitch: 0  },
  'en-US': { rate:  0,  pitch: 0  },
  'en-IN': { rate: -5,  pitch: 0  },
  'en-GB': { rate: -3,  pitch: 2  },
  'en-AU': { rate: -2,  pitch: 0  },
  'en-CA': { rate:  0,  pitch: 0  },
  'ja-JP': { rate: -5,  pitch: 0  },
  'zh-CN': { rate: -5,  pitch: 0  },
  'ko-KR': { rate: -3,  pitch: 0  },
  'ar-SA': { rate: -8,  pitch: 0  },
};

// ─── Browser Web Speech voice name hints per region/gender ───────
// Used to match browser OS voices when available
export const BROWSER_VOICE_HINTS = {
  'ta-IN': {
    female: ['google தமிழ்', 'pallavi', 'heera', 'kalpana', 'veena', 'lekha'],
    male:   ['google தமிழ்', 'valluvar', 'hemant', 'ravi'],
  },
  'ta-LK': {
    female: ['saranya', 'google தமிழ்'],
    male:   ['kumar',   'google தமிழ்'],
  },
  'ta-MY': {
    female: ['surya',   'google தமிழ்'],
    male:   ['karthik', 'google தமிழ்'],
  },
  'ta-SG': {
    female: ['venba',   'google தமிழ்'],
    male:   ['anbu',    'google தமிழ்'],
  },
  'hi-IN': {
    female: ['google हिन्दी', 'swara', 'heera', 'kalpana', 'hemlatadevi'],
    male:   ['google हिन्दी', 'madhur', 'hemant', 'ravi'],
  },
  'te-IN': {
    female: ['google తెలుగు', 'shruti'],
    male:   ['google తెలుగు', 'mohan'],
  },
  'kn-IN': {
    female: ['google ಕನ್ನಡ', 'sapna'],
    male:   ['google ಕನ್ನಡ', 'gagan'],
  },
  'ml-IN': {
    female: ['google മലയാളം', 'sobhana'],
    male:   ['google മലയാളം', 'midhun'],
  },
  'mr-IN': {
    female: ['google मराठी', 'aarohi'],
    male:   ['google मराठी', 'manohar'],
  },
  'gu-IN': {
    female: ['google ગુજરાતી', 'dhwani'],
    male:   ['google ગુજરાતી', 'niranjan'],
  },
  'pa-IN': {
    female: ['vaani'],
    male:   ['ojasw'],
  },
  'en-US': {
    female: ['samantha', 'zira', 'google us english', 'jenny', 'aria', 'michelle'],
    male:   ['alex', 'david', 'mark', 'google us english male', 'guy', 'andrew'],
  },
  'en-IN': {
    female: ['neerja', 'heera', 'raveena'],
    male:   ['prabhat', 'ravi'],
  },
  'en-GB': {
    female: ['sonia', 'hazel', 'kate', 'moira'],
    male:   ['ryan', 'george', 'daniel'],
  },
  'en-AU': {
    female: ['natasha', 'karen'],
    male:   ['william', 'lee'],
  },
  'en-CA': {
    female: ['clara'],
    male:   ['liam'],
  },
  'es-ES': {
    female: ['elvira', 'monica'],
    male:   ['alvaro', 'pablo'],
  },
  'es-MX': {
    female: ['dalia', 'sabina'],
    male:   ['jorge', 'raul'],
  },
  'fr-FR': {
    female: ['denise', 'amelie'],
    male:   ['henri', 'thomas'],
  },
  'zh-CN': {
    female: ['xiaoxiao', 'google 普通话（中国大陆）', 'ting-ting'],
    male:   ['yunxi', 'google 普通话（中国大陆）'],
  },
  'ja-JP': {
    female: ['nanami', 'kyoko', 'google 日本語'],
    male:   ['keita', 'otoya', 'google 日本語'],
  },
  'ko-KR': {
    female: ['sunhi', 'google 한국의'],
    male:   ['injoon', 'google 한국의'],
  },
  'ar-SA': {
    female: ['zariyah'],
    male:   ['hamed'],
  },
  'de-DE': {
    female: ['katja', 'hedda', 'google deutsch'],
    male:   ['conrad', 'stefan', 'google deutsch'],
  },
};

// ─── LANGUAGES array ─────────────────────────────────────────────
export const LANGUAGES = [
  {
    id: 'tamil', name: 'Tamil', nativeName: 'தமிழ்', flag: '🇮🇳',
    groqCode: 'ta', webSpeechCode: 'ta',
    systemName: 'Tamil',
    regions: [
      { id: 'ta-IN', name: 'Indian Tamil',    shortName: 'India',     flag: '🇮🇳', accent: 'Chennai/Standard' },
      { id: 'ta-LK', name: 'Sri Lankan Tamil',shortName: 'Sri Lanka', flag: '🇱🇰', accent: 'Jaffna' },
      { id: 'ta-MY', name: 'Malaysian Tamil', shortName: 'Malaysia',  flag: '🇲🇾', accent: 'KL/Malaysian' },
      { id: 'ta-SG', name: 'Singapore Tamil', shortName: 'Singapore', flag: '🇸🇬', accent: 'Singapore' },
    ],
  },
  {
    id: 'english', name: 'English', nativeName: 'English', flag: '🇺🇸',
    groqCode: 'en', webSpeechCode: 'en',
    systemName: 'English',
    regions: [
      { id: 'en-US', name: 'US English',        shortName: 'USA',       flag: '🇺🇸', accent: 'American' },
      { id: 'en-IN', name: 'Indian English',     shortName: 'India',     flag: '🇮🇳', accent: 'Indian' },
      { id: 'en-GB', name: 'UK English',         shortName: 'UK',        flag: '🇬🇧', accent: 'British' },
      { id: 'en-AU', name: 'Australian English', shortName: 'Australia', flag: '🇦🇺', accent: 'Australian' },
      { id: 'en-CA', name: 'Canadian English',   shortName: 'Canada',    flag: '🇨🇦', accent: 'Canadian' },
    ],
  },
  {
    id: 'hindi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳',
    groqCode: 'hi', webSpeechCode: 'hi',
    systemName: 'Hindi',
    regions: [
      { id: 'hi-IN', name: 'Standard Hindi', shortName: 'India', flag: '🇮🇳', accent: 'Delhi/Standard' },
    ],
  },
  {
    id: 'telugu', name: 'Telugu', nativeName: 'తెలుగు', flag: '🇮🇳',
    groqCode: 'te', webSpeechCode: 'te',
    systemName: 'Telugu',
    regions: [
      { id: 'te-IN', name: 'Telugu (India)', shortName: 'India', flag: '🇮🇳', accent: 'Andhra/Telangana' },
    ],
  },
  {
    id: 'kannada', name: 'Kannada', nativeName: 'ಕನ್ನಡ', flag: '🇮🇳',
    groqCode: 'kn', webSpeechCode: 'kn',
    systemName: 'Kannada',
    regions: [
      { id: 'kn-IN', name: 'Kannada (India)', shortName: 'India', flag: '🇮🇳', accent: 'Bengaluru' },
    ],
  },
  {
    id: 'malayalam', name: 'Malayalam', nativeName: 'മലയാളം', flag: '🇮🇳',
    groqCode: 'ml', webSpeechCode: 'ml',
    systemName: 'Malayalam',
    regions: [
      { id: 'ml-IN', name: 'Malayalam (India)', shortName: 'India', flag: '🇮🇳', accent: 'Kerala' },
    ],
  },
  {
    id: 'marathi', name: 'Marathi', nativeName: 'मराठी', flag: '🇮🇳',
    groqCode: 'mr', webSpeechCode: 'mr',
    systemName: 'Marathi',
    regions: [
      { id: 'mr-IN', name: 'Marathi (India)', shortName: 'India', flag: '🇮🇳', accent: 'Pune/Mumbai' },
    ],
  },
  {
    id: 'gujarati', name: 'Gujarati', nativeName: 'ગુજરાતી', flag: '🇮🇳',
    groqCode: 'gu', webSpeechCode: 'gu',
    systemName: 'Gujarati',
    regions: [
      { id: 'gu-IN', name: 'Gujarati (India)', shortName: 'India', flag: '🇮🇳', accent: 'Ahmedabad' },
    ],
  },
  {
    id: 'punjabi', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', flag: '🇮🇳',
    groqCode: 'pa', webSpeechCode: 'pa',
    systemName: 'Punjabi',
    regions: [
      { id: 'pa-IN', name: 'Punjabi (India)',    shortName: 'India',    flag: '🇮🇳', accent: 'Amritsar' },
      { id: 'pa-PK', name: 'Punjabi (Pakistan)', shortName: 'Pakistan', flag: '🇵🇰', accent: 'Lahore' },
    ],
  },
  {
    id: 'spanish', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸',
    groqCode: 'es', webSpeechCode: 'es',
    systemName: 'Spanish',
    regions: [
      { id: 'es-ES', name: 'Spain Spanish',   shortName: 'Spain',  flag: '🇪🇸', accent: 'Castilian' },
      { id: 'es-US', name: 'US Spanish',      shortName: 'USA',    flag: '🇺🇸', accent: 'American' },
      { id: 'es-MX', name: 'Mexican Spanish', shortName: 'Mexico', flag: '🇲🇽', accent: 'Mexican' },
    ],
  },
  {
    id: 'french', name: 'French', nativeName: 'Français', flag: '🇫🇷',
    groqCode: 'fr', webSpeechCode: 'fr',
    systemName: 'French',
    regions: [
      { id: 'fr-FR', name: 'France French',   shortName: 'France', flag: '🇫🇷', accent: 'Parisian' },
      { id: 'fr-CA', name: 'Canadian French', shortName: 'Canada', flag: '🇨🇦', accent: 'Québécois' },
    ],
  },
  {
    id: 'arabic', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦',
    groqCode: 'ar', webSpeechCode: 'ar',
    systemName: 'Arabic',
    regions: [
      { id: 'ar-SA', name: 'Saudi Arabic',    shortName: 'Saudi', flag: '🇸🇦', accent: 'Gulf' },
      { id: 'ar-AE', name: 'UAE Arabic',      shortName: 'UAE',   flag: '🇦🇪', accent: 'Emirati' },
      { id: 'ar-EG', name: 'Egyptian Arabic', shortName: 'Egypt', flag: '🇪🇬', accent: 'Egyptian' },
    ],
  },
  {
    id: 'chinese', name: 'Chinese', nativeName: '中文', flag: '🇨🇳',
    groqCode: 'zh', webSpeechCode: 'zh',
    systemName: 'Chinese (Mandarin)',
    regions: [
      { id: 'zh-CN', name: 'Simplified Chinese',  shortName: 'China',  flag: '🇨🇳', accent: 'Mandarin' },
      { id: 'zh-TW', name: 'Traditional Chinese', shortName: 'Taiwan', flag: '🇹🇼', accent: 'Taiwanese' },
    ],
  },
  {
    id: 'japanese', name: 'Japanese', nativeName: '日本語', flag: '🇯🇵',
    groqCode: 'ja', webSpeechCode: 'ja',
    systemName: 'Japanese',
    regions: [
      { id: 'ja-JP', name: 'Japanese', shortName: 'Japan', flag: '🇯🇵', accent: 'Standard' },
    ],
  },
  {
    id: 'korean', name: 'Korean', nativeName: '한국어', flag: '🇰🇷',
    groqCode: 'ko', webSpeechCode: 'ko',
    systemName: 'Korean',
    regions: [
      { id: 'ko-KR', name: 'Korean', shortName: 'Korea', flag: '🇰🇷', accent: 'Seoul' },
    ],
  },
];

export const getLangById   = (id) => LANGUAGES.find((l) => l.id === id);
export const getDefaultRegion = (lang) => lang?.regions?.[0] ?? null;
export const getEdgeVoice  = (regionCode, gender = 'female') => {
  const map = EDGE_VOICES[regionCode];
  if (map) return map[gender] || map.female;
  const lang = regionCode.split('-')[0];
  const fb   = Object.entries(EDGE_VOICES).find(([k]) => k.startsWith(lang));
  return fb ? (fb[1][gender] || fb[1].female) : 'en-US-JennyNeural';
};
