import { expect, test } from 'vitest';
import {
  getFilePriority,
  getNextFilePriority,
  getNextPriority,
} from '~helpers/priorityHelper';

test('the next priority of a torrent goes from high back to low', () => {
  expect(getNextPriority(-1)).toBe(0);
  expect(getNextPriority(0)).toBe(1);
  expect(getNextPriority(1)).toBe(-1);
});

test('the next priority of a file includes not downloading it', () => {
  expect(getNextFilePriority(-1)).toBe(0);
  expect(getNextFilePriority(0)).toBe(1);
  expect(getNextFilePriority(1)).toBe('unwanted');
  expect(getNextFilePriority('unwanted')).toBe(-1);
});

test('an unwanted file has no other priority', () => {
  const stats = { bytes_completed: 0, priority: 1 } as const;

  expect(getFilePriority({ ...stats, wanted: true })).toBe(1);
  expect(getFilePriority({ ...stats, wanted: false })).toBe('unwanted');
});
