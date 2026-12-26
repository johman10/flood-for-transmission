import config, { isLanguage } from '~helpers/configHelper';
import {
  FALLBACK_LANGUAGE,
  LANGUAGES,
  type LanguageCode,
} from '~helpers/constants/languages';
import {
  ifValid,
  LocalStorageStore,
} from '~helpers/stores/localStorageStore.svelte';
import type { Translations } from '~types/translations';
import en from '../../locales/en.json';

// With the full key of every translation, such as "settings.speed.title"
const flattenTranslations = (
  translations: Translations,
  prefix = ''
): [string, string][] =>
  Object.entries(translations).flatMap(([key, value]) =>
    typeof value === 'string'
      ? [[prefix + key, value] as [string, string]]
      : flattenTranslations(value, `${prefix}${key}.`)
  );

const createLanguage = (code: LanguageCode, translations: Translations) => ({
  code,
  translations: new Map(
    // Weblate saves the missing part of an unfinished plural as an empty text
    flattenTranslations(translations).filter(([, text]) => text)
  ),
  pluralRules: new Intl.PluralRules(code),
});

export type LoadedLanguage = ReturnType<typeof createLanguage>;

export const english = createLanguage(FALLBACK_LANGUAGE, en);

class LanguageStore extends LocalStorageStore<LanguageCode> {
  #loaded = $state.raw([english]);

  constructor() {
    super('language', config.LANGUAGE, ifValid(isLanguage));
  }

  // The language of the interface. This is English when the chosen language
  // couldn't be loaded.
  get current(): LoadedLanguage {
    return this.#loaded.find(({ code }) => code === this.value) ?? english;
  }

  // Do this before choosing a language, throws when it can't be downloaded
  async load(code: LanguageCode): Promise<void> {
    const language = LANGUAGES.find((language) => language.code === code);
    if (!language || !('url' in language)) return;
    if (this.#loaded.some((loaded) => loaded.code === code)) return;

    // Not an import, because some browsers never try a failed one again
    const response = await fetch(language.url);
    if (!response.ok) {
      throw new Error(`Failed to load ${language.name}: ${response.status}`);
    }
    const translations = (await response.json()) as Translations;
    this.#loaded = [...this.#loaded, createLanguage(code, translations)];
  }
}

export const language = new LanguageStore();

// The interface waits for this, so that it doesn't show English first
try {
  await language.load(language.value);
} catch (error) {
  console.error('Something went wrong while loading the language', error);
}
