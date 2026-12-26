import type {
  TranslationKey,
  Translations,
  TranslationValues,
} from '~types/translations';
import en from '../locales/en.json';

export const LANGUAGE = 'en';

// The language files use the i18next v4 format. Only placeholders and plurals
// are supported, switch to i18next when more than that is needed.
const PLACEHOLDER_REGEX = /{{(\w+)}}/g;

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

const translations = new Map(flattenTranslations(en));
const pluralRules = new Intl.PluralRules(LANGUAGE);

// The text as it is in the language file, `count` selects the plural
export function getTemplate(
  key: TranslationKey,
  { count }: TranslationValues = {}
): string {
  return (
    translations.get(key) ??
    translations.get(`${key}_${pluralRules.select(Number(count))}`) ??
    translations.get(`${key}_other`) ??
    key
  );
}

export function fillTemplate(
  template: string,
  values: TranslationValues = {}
): string {
  return template.replace(PLACEHOLDER_REGEX, (placeholder, name: string) => {
    if (name in values) return String(values[name]);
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
  new Intl.ListFormat(LANGUAGE, { type: 'unit' }).format(parts);
