import { beforeEach, expect, test, vi } from 'vitest';
import {
  getDutchRequestCount,
  setConfigResponse,
  setDutchResponse,
} from '~test/requests';

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

const load = async () => ({
  ...(await import('~helpers/stores/language.svelte')),
  ...(await import('~helpers/numberHelper.svelte')),
  ...(await import('~helpers/timeHelper')),
  ...(await import('~helpers/translationHelper')),
});

const setBrowserLanguage = (code: string) =>
  vi.spyOn(navigator, 'language', 'get').mockReturnValue(code);

test('is English by default, also in a Dutch browser', async () => {
  setBrowserLanguage('nl-NL');
  const { language, t } = await load();

  expect(language.current.code).toBe('en');
  expect(t('common.cancel')).toBe('Cancel');
  expect(getDutchRequestCount()).toBe(0);
});

test('waits for the language of config.json', async () => {
  setConfigResponse(() => Response.json({ LANGUAGE: 'nl' }));
  const { t } = await load();

  expect(t('common.cancel')).toBe('Annuleren');
  expect(window.localStorage).toHaveLength(0);
});

test('prefers the language that is chosen in the browser', async () => {
  setConfigResponse(() => Response.json({ LANGUAGE: 'nl' }));
  window.localStorage.setItem('language', '"en"');
  const { t } = await load();

  expect(t('common.cancel')).toBe('Cancel');
  expect(getDutchRequestCount()).toBe(0);
});

test.each(['"xx"', '"NL"', 'null', '{'])(
  'ignores the unknown language %s in the browser',
  async (stored) => {
    setConfigResponse(() => Response.json({ LANGUAGE: 'nl' }));
    window.localStorage.setItem('language', stored);
    const { language } = await load();

    expect(language.current.code).toBe('nl');
  }
);

test.each<[string, () => Response | Promise<Response>]>([
  ['is missing', () => new Response(null, { status: 404 })],
  ['is not JSON', () => new Response('<html>')],
  ['fails to load', () => Promise.reject(new TypeError('Failed to fetch'))],
])('is completely English when the language %s', async (_, response) => {
  setDutchResponse(response);
  window.localStorage.setItem('language', '"nl"');
  const {
    formatRatioValue,
    formatDuration,
    getWeekdayName,
    joinParts,
    language,
    t,
  } = await load();

  expect(console.error).toHaveBeenCalledOnce();
  expect(language.current.code).toBe('en');
  expect(t('trackers.downloads', { count: 1234 })).toBe('1,234 downloads');
  expect(formatRatioValue(1.5)).toBe('1.50');
  expect(formatDuration(90)).toBe('1 minute and 30 seconds');
  expect(getWeekdayName(1)).toBe('Mon');
  expect(joinParts(['a', 'b'])).toBe('a, b');
  // It's tried again the next time
  expect(language.value).toBe('nl');
  expect(window.localStorage.getItem('language')).toBe('"nl"');

  setDutchResponse((translations) => Response.json(translations));
  await language.load('nl');
  expect(t('common.cancel')).toBe('Annuleren');
});

test('formats everything for the chosen language', async () => {
  window.localStorage.setItem('language', '"nl"');
  const {
    formatPercentage,
    formatRatioValue,
    formatSizeValue,
    formatDuration,
    getWeekdayName,
    relativeTime,
    t,
  } = await load();

  expect(t('trackers.downloads', { count: 1234 })).toBe('1.234 downloads');
  expect(formatSizeValue(1.5)).toBe('1,5');
  expect(formatRatioValue(1)).toBe('1,00');
  expect(formatPercentage(45.67)).toBe('45,67%');
  expect(formatDuration(90)).toBe('1 minuut en 30 seconden');
  expect(getWeekdayName(1)).toBe('ma');
  expect(relativeTime(Date.now() - 60_000)).toBe('1 minuut geleden');
});

test('shows a missing translation in English', async () => {
  setDutchResponse(() =>
    Response.json({ common: { cancel: 'Annuleren' }, trackers: {} })
  );
  window.localStorage.setItem('language', '"nl"');
  const { t } = await load();

  expect(t('common.cancel')).toBe('Annuleren');
  expect(t('common.tryAgain')).toBe('Try again');
  expect(t('trackers.seeds', { count: 1 })).toBe('1 seed');
  expect(t('trackers.seeds', { count: 2 })).toBe('2 seeds');
});

test('treats an empty translation as a missing one', async () => {
  setDutchResponse(() =>
    Response.json({
      common: { cancel: '' },
      trackers: {
        seeds_one: '',
        seeds_other: '{{count}} zaden',
        leechers_one: '{{count}} zuiger',
        leechers_other: '',
      },
    })
  );
  window.localStorage.setItem('language', '"nl"');
  const { t } = await load();

  expect(t('common.cancel')).toBe('Cancel');
  expect(t('trackers.seeds', { count: 1 })).toBe('1 zaden');
  expect(t('trackers.leechers', { count: 1 })).toBe('1 zuiger');
  expect(t('trackers.leechers', { count: 2 })).toBe('2 leechers');
});

test('downloads a language once', async () => {
  const { language } = await load();
  await language.load('nl');
  await language.load('en');
  await language.load('nl');

  expect(getDutchRequestCount()).toBe(1);
  // Loading alone doesn't change the language
  expect(language.current.code).toBe('en');
});
