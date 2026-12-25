import { alerts } from '~helpers/stores/alerts.svelte';
import { torrents } from '~helpers/stores/torrents.svelte';
import { countTorrents } from '~helpers/torrentHelper';
import type { AddTorrentArguments } from '~types/transmission';

const toBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    // The result is always a string when reading as data URL.
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = () =>
      reject(new Error(`Failed to read ${file.name}`, { cause: reader.error }));
  });
};

export const getFileAddBody = (
  files: File[],
  start: boolean,
  destination: string
): Promise<AddTorrentArguments[]> => {
  const promises = files.map((file) => toBase64(file));
  return Promise.all(promises).then((base64Files) =>
    base64Files.map((base64File) => ({
      metainfo: base64File,
      paused: !start,
      download_dir: destination,
    }))
  );
};

const alertAddResult = (
  addedCount: number,
  duplicateCount: number,
  failedCount: number
): void => {
  if (!failedCount && !duplicateCount) {
    alerts.add(`Successfully added ${countTorrents(addedCount)}`);
    return;
  }

  if (!addedCount && !failedCount) {
    alerts.add(
      duplicateCount === 1
        ? 'The uploaded torrent already exists'
        : 'All the uploaded torrents already exist',
      'negative'
    );
    return;
  }

  if (!addedCount && !duplicateCount) {
    alerts.add(
      `Failed to add ${countTorrents(failedCount)}, please try again`,
      'negative'
    );
    return;
  }

  const results = [
    addedCount && `added ${countTorrents(addedCount)}`,
    duplicateCount &&
      `${countTorrents(duplicateCount)} already ${duplicateCount === 1 ? 'exists' : 'exist'}`,
    failedCount && `${failedCount} failed`,
  ]
    .filter(Boolean)
    .join(', ');
  alerts.add(results[0].toUpperCase() + results.slice(1), 'negative');
};

// Shows how it went, and returns per torrent if Transmission has it now
export const addTorrents = async (
  items: AddTorrentArguments[]
): Promise<boolean[]> => {
  const results = await Promise.allSettled(
    items.map((item) => torrents.add(item))
  );
  const duplicateCount = results.filter(
    (result) =>
      result.status === 'fulfilled' && result.value.result.torrent_duplicate
  ).length;
  const isAdded = results.map((result) => {
    if (result.status === 'rejected') console.error(result.reason);
    return result.status === 'fulfilled';
  });
  const failedCount = isAdded.filter((added) => !added).length;

  alertAddResult(
    items.length - duplicateCount - failedCount,
    duplicateCount,
    failedCount
  );
  return isAdded;
};

export const areAllFilesValid = (
  files: File[],
  acceptList: string[]
): boolean => {
  return files.every((file) => {
    const name = file.name.toLowerCase();
    return acceptList.some((type) =>
      type.startsWith('.')
        ? name.endsWith(type.toLowerCase())
        : type === file.type
    );
  });
};

const isSameFile = (a: File, b: File): boolean =>
  a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

export const getUniqueFiles = (files: File[]): File[] => {
  return files.filter(
    (file, index) =>
      files.findIndex((otherFile) => isSameFile(file, otherFile)) === index
  );
};
