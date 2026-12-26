import type en from '../locales/en.json';

// The content of a language file
export type Translations = { [key: string]: string | Translations };

type PluralSuffix = `_${Intl.LDMLPluralRule}`;
type WithoutSuffix<Key extends string> =
  Key extends `${infer Base}${PluralSuffix}` ? Base : Key;
type KeysOf<File> = {
  [Key in keyof File & string]: File[Key] extends string
    ? WithoutSuffix<Key>
    : `${Key}.${KeysOf<File[Key]>}`;
}[keyof File & string];

// Plurals are used without their suffix
export type TranslationKey = KeysOf<typeof en>;

// The count selects the plural, and is formatted for the language
export type TranslationValues = Record<string, string | number> & {
  count?: number;
};
