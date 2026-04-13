export const LANGUAGES: Record<string, string> = {
  'de': 'Deutsch',
  'fr': 'Français',
  'it': 'Italiano',
  'en': 'English',
  'zh': '中文',
  'es': 'Español',
  'pt': 'Português',
  'ar': 'العربية',
};

export const LANG_MAP: Record<string, string> = {
  de: 'de',
  fr: 'fr',
  it: 'it',
  en: 'en',
  zh: 'en',
  ar: 'en',
  es: 'en',
  pt: 'en',
};

export const CANTONS = [
  'AG', 'AI', 'AR', 'BE', 'BL', 'BS', 'FR', 'GE', 'GL',
  'GR', 'JU', 'LU', 'NE', 'NW', 'OW', 'SG', 'SH', 'SO',
  'SZ', 'TG', 'TI', 'UR', 'VD', 'VS', 'ZG', 'ZH',
].sort();

export const MOODS = [
  { value: 1, label: '😞', desc: 'Very difficult' },
  { value: 2, label: '😕', desc: 'Difficult' },
  { value: 3, label: '😐', desc: 'OK' },
  { value: 4, label: '😊', desc: 'Good' },
  { value: 5, label: '😄', desc: 'Excellent' },
];
