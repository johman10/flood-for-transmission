import { expect, test } from 'vitest';
import { loadStores, passTime } from '~test/stores';
import { createTorrent } from '~test/torrents';

test('adds a sample every second and keeps the last 60', async () => {
  const { rateData } = await loadStores({
    torrents: [createTorrent({ rate_download: 1, rate_upload: 2 })],
  });
  const now = Date.now();
  expect(rateData.value.download).toEqual(new Array<number>(60).fill(0));

  await passTime(1000);
  expect(rateData.value.download).toEqual([
    ...new Array<number>(59).fill(0),
    1,
  ]);
  expect(rateData.value.upload).toEqual([...new Array<number>(59).fill(0), 2]);

  await passTime(60_000);
  const { download, upload, timestamps } = rateData.value;
  expect(download).toEqual(new Array<number>(60).fill(1));
  expect(upload).toEqual(new Array<number>(60).fill(2));
  expect(timestamps).toEqual(
    Array.from({ length: 60 }, (_, index) => now + (index + 2) * 1000)
  );
});
