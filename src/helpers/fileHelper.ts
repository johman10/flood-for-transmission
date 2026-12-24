import { alerts } from '~helpers/stores/alerts.svelte';
import type {
  AddTorrentArguments,
  JsonRpcSuccessResponse,
  TorrentAddResponse,
} from '~types/transmission';

const toBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    // The result is always a string when reading as data URL.
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = (error) => reject(error);
  });
};

const pluralizeTorrent = (count: number): string =>
  count === 1 ? 'torrent' : 'torrents';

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

export const handleTorrentAddResponses = (
  responses: JsonRpcSuccessResponse<TorrentAddResponse>[]
): void => {
  const duplicateCount = responses.filter(
    (response) => response.result.torrent_duplicate
  ).length;
  const successCount = responses.length - duplicateCount;

  if (!duplicateCount) {
    alerts.add(
      `Successfully added ${successCount} ${pluralizeTorrent(successCount)}`
    );
  } else if (!successCount) {
    alerts.add(
      duplicateCount === 1
        ? 'The uploaded torrent already exists'
        : 'All the uploaded torrents already exist',
      'negative'
    );
  } else {
    alerts.add(
      `Successfully added ${successCount} ${pluralizeTorrent(successCount)}, the other ${duplicateCount} ${pluralizeTorrent(duplicateCount)} already ${duplicateCount === 1 ? 'exists' : 'exist'}`,
      'negative'
    );
  }
};

export const areAllFilesValid = (
  files: File[],
  acceptList: string[]
): boolean => {
  return files.every((file) => {
    const splitName = file.name.split('.');
    const extension = `.${splitName[splitName.length - 1]}`;
    return acceptList.some((type) => type === file.type || type === extension);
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
