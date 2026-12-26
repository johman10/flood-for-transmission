import nl from '../../locales/nl.json?url';

export const FALLBACK_LANGUAGE = 'en';

// The supported languages, ordered by their own name. All but English are
// downloaded when they're used. See docs/adding-a-language.md.
export const LANGUAGES = [
  { code: FALLBACK_LANGUAGE, name: 'English' },
  { code: 'nl', name: 'Nederlands', url: nl },
] as const;

export type LanguageCode = (typeof LANGUAGES)[number]['code'];
