import { expect, test, vi } from 'vitest';
import { copyToClipboard } from '~helpers/copyHelper';

// jsdom has no clipboard, just like a browser without HTTPS
const fakeCopy = (isCopied: boolean) => {
  const copy = vi.fn<(command: string) => boolean>(() => isCopied);
  document.execCommand = copy;
  return copy;
};

test('fails when the browser refuses to copy', async () => {
  fakeCopy(false);

  await expect(copyToClipboard('text')).rejects.toEqual(
    new Error("The browser didn't copy the text")
  );
  expect(document.querySelector('textarea')).toBeNull();
});

test('copies without HTTPS', async () => {
  const copy = fakeCopy(true);

  await copyToClipboard('text');

  expect(copy).toHaveBeenCalledExactlyOnceWith('copy');
  expect(document.querySelector('textarea')).toBeNull();
});
