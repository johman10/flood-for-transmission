import type { TorrentFile } from '~types/transmission';

export type FolderFile = TorrentFile & {
  fileName: string;
  // Position in the list from Transmission, which is how the RPC API refers to files.
  index: number;
};

export type FolderStructure = {
  folders: Map<string, FolderStructure>;
  files: FolderFile[];
};

const getEmptyFolder = (): FolderStructure => ({
  folders: new Map(),
  files: [],
});

const getOrAddFolder = (
  name: string,
  { folders }: FolderStructure
): FolderStructure => {
  const existingFolder = folders.get(name);
  if (existingFolder) return existingFolder;

  const folder = getEmptyFolder();
  folders.set(name, folder);
  return folder;
};

const hasWrappingFolder = (sampleFile: TorrentFile): boolean =>
  sampleFile.name.includes('/');

export const getAllFiles = (structure: FolderStructure): FolderFile[] => {
  return [
    ...structure.files,
    ...[...structure.folders.values()].flatMap(getAllFiles),
  ];
};

// Returns the absolute path folder that contains all the files
export const getMainFolder = (
  downloadDir: string,
  sampleFile: TorrentFile
): string => {
  if (hasWrappingFolder(sampleFile)) {
    const filePathParts = sampleFile.name.split('/');
    return `${downloadDir}/${filePathParts[0]}`;
  }

  return downloadDir;
};

// Expects the files in the order in which Transmission returned them
export const getFolderStructure = (files: TorrentFile[]): FolderStructure => {
  const structure = getEmptyFolder();

  files
    .map((file, index) => ({ file, index }))
    .sort((a, b) =>
      a.file.name.localeCompare(b.file.name, undefined, { numeric: true })
    )
    .forEach(({ file, index }) => {
      const parts = file.name.split('/');
      const fileName = parts[parts.length - 1];
      // Without the main folder and the file name
      const folderNames = parts.slice(1, -1);

      const folder = folderNames.reduce(
        (parent, name) => getOrAddFolder(name, parent),
        structure
      );
      folder.files.push({ ...file, fileName, index });
    });

  return structure;
};
