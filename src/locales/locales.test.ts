import { describe, expect, test } from 'vitest';
import type { Translations } from '~types/translations';
import en from './en.json';

const KEY_REGEX = /^([a-zA-Z0-9]+)(?:_(zero|one|two|few|many|other))?$/;
const PLACEHOLDER_REGEX = /{{\w+}}/g;
const TAG_REGEX = /<(\w+)>[^<>]*<\/\1>/g;

const getParts = (text: string): string[] =>
  [
    ...(text.match(PLACEHOLDER_REGEX) ?? []),
    ...[...text.matchAll(TAG_REGEX)].map(([, tag]) => `<${tag}>`),
  ].sort();

// A plural for one number, such as "one torrent", can do without the count
const withoutCount = (parts: string[]): string[] =>
  parts.filter((part) => part !== '{{count}}');

// What is wrong with the translations, by the rules of the translation helper
function getProblems(
  language: string,
  translations: Translations,
  english: Translations = en
): string[] {
  const { pluralCategories } = new Intl.PluralRules(language).resolvedOptions();

  return Object.entries(translations).flatMap(([key, text]) => {
    if (typeof text !== 'string') {
      const group = english[key];
      return typeof group === 'object'
        ? getProblems(language, text, group)
        : [`${key}: not in en.json`];
    }

    const [, name, plural] = KEY_REGEX.exec(key) ?? [];
    if (!name) return [`${key}: only plurals can have a suffix`];
    if (plural && !pluralCategories.some((category) => category === plural)) {
      return [`${key}: this language doesn't have this plural`];
    }
    if (
      plural &&
      (!(`${name}_other` in translations) || name in translations)
    ) {
      return [`${key}: plurals need "_other", and no key without a suffix`];
    }

    const rest = text.replace(PLACEHOLDER_REGEX, '').replace(TAG_REGEX, '');
    if (/{{|}}|\$t\(|[<>]/.test(rest)) return [`${key}: unsupported syntax`];

    const expected = english[name] ?? english[`${name}_other`];
    if (typeof expected !== 'string') return [`${key}: not in en.json`];
    if (!text) return [];

    const [actualParts, expectedParts] = [text, expected]
      .map(getParts)
      .map((parts) => (plural ? withoutCount(parts) : parts));
    return actualParts.join() === expectedParts.join()
      ? []
      : [`${key}: other placeholders or tags than in English`];
  });
}

const files = import.meta.glob<Translations>('./*.json', {
  eager: true,
  import: 'default',
});

test.each(Object.entries(files))('%s is valid', (path, file) => {
  const language = path.replace(/^\.\/|\.json$/g, '');
  expect(getProblems(language, file)).toEqual([]);
});

describe('finds', () => {
  test.each<[string, Translations]>([
    ['nesting', { common: { cancel: '$t(common.tryAgain)' } }],
    ['formatting', { fields: { removeFile: '{{name, uppercase}}' } }],
    ['unescaped values', { fields: { removeFile: '{{- name}}' } }],
    ['nested values', { fields: { removeFile: '{{file.name}}' } }],
    ['context', { common: { cancel_male: 'Cancel' } }],
    [
      'ordinals',
      { addTorrents: { succeeded_ordinal_other: '{{count}} torrents' } },
    ],
    // i18next uses this for 0 in every language, the browser doesn't
    [
      'a plural that the language does not have',
      {
        addTorrents: {
          succeeded_zero: 'No torrents',
          succeeded_other: '{{count}} torrents',
        },
      },
    ],
    [
      'a missing "other" plural',
      { addTorrents: { succeeded_one: '{{count}} torrent' } },
    ],
    ['a missing placeholder', { fields: { removeFile: 'Remove' } }],
    ['another placeholder', { fields: { removeFile: 'Remove {{file}}' } }],
    [
      'a missing tag',
      { torrentList: { connections: '{{active}} of {{connected}}' } },
    ],
    [
      'an unclosed tag',
      { torrentList: { connections: '{{active}} <small>of {{connected}}' } },
    ],
    ['a key that English does not have', { common: { unknown: 'Unknown' } }],
    ['a group that English does not have', { unknown: { cancel: 'Cancel' } }],
  ])('%s', (_, file) => {
    expect(getProblems('en', file)).toHaveLength(1);
  });

  // Weblate can save an unfinished translation like this
  test('nothing in an empty translation', () => {
    const file = { fields: { removeFile: '' } };
    expect(getProblems('en', file)).toEqual([]);
  });

  test('nothing in a plural without the count', () => {
    const file = {
      addTorrents: {
        succeeded_one: 'One torrent',
        succeeded_other: '{{count}} torrents',
      },
    };
    expect(getProblems('en', file)).toEqual([]);
  });
});
