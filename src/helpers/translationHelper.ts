import { formatCount } from '~helpers/numberHelper.svelte';
import {
  english,
  language,
  type LoadedLanguage,
} from '~helpers/stores/language.svelte';
import type { TranslationKey, TranslationValues } from '~types/translations';

// The language files use the i18next v4 format. Only placeholders and plurals
// are supported, switch to i18next when more than that is needed.
const PLACEHOLDER_REGEX = /{{(\w+)}}/g;

function findTemplate(
  { translations, pluralRules }: LoadedLanguage,
  key: TranslationKey,
  { count }: TranslationValues
): string | undefined {
  return (
    translations.get(key) ??
    translations.get(`${key}_${pluralRules.select(Number(count))}`) ??
    translations.get(`${key}_other`)
  );
}

// The text as it is in the language file, `count` selects the plural
export function getTemplate(
  key: TranslationKey,
  values: TranslationValues = {}
): string {
  return (
    findTemplate(language.current, key, values) ??
    // Not translated yet
    findTemplate(english, key, values) ??
    key
  );
}

export function fillTemplate(
  template: string,
  values: TranslationValues = {}
): string {
  return template.replace(PLACEHOLDER_REGEX, (placeholder, name: string) => {
    if (name in values) {
      // Other numbers, such as a port, stay as they are
      return name === 'count'
        ? formatCount(Number(values[name]))
        : String(values[name]);
    }
    // Users see the placeholder instead of a broken page
    if (import.meta.env.DEV) throw new Error(`No value for ${placeholder}`);
    return placeholder;
  });
}

// Use it when the text is shown and not once on import, otherwise the text
// doesn't change along with the language
export function t(key: TranslationKey, values?: TranslationValues): string {
  return fillTemplate(getTemplate(key, values), values);
}

// Joins complete parts, such as "1 added" and "2 failed". Never use it for parts
// of a sentence, because their order differs per language.
export const joinParts = (parts: string[]): string =>
  new Intl.ListFormat(language.current.code, { type: 'unit' }).format(parts);
