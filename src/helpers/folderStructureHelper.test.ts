import { describe, expect, test } from 'vitest';
import {
  getAllFiles,
  getFolderStructure,
  getMainFolder,
} from '~helpers/folderStructureHelper';
import { createTorrentFile } from '~test/torrents';

const createFiles = (names: string[]) =>
  names.map((name) => createTorrentFile({ name }));

describe('getFolderStructure', () => {
  test('has no files without files', () => {
    const structure = getFolderStructure([]);

    expect(structure.files).toEqual([]);
    expect(structure.folders.size).toBe(0);
  });

  test('works for a torrent of a single file', () => {
    const { files, folders } = getFolderStructure(createFiles(['file.txt']));

    expect(files).toMatchObject([{ fileName: 'file.txt', index: 0 }]);
    expect(folders.size).toBe(0);
  });

  test('leaves out the main folder and nests the others', () => {
    const { files, folders } = getFolderStructure(
      createFiles(['Main/a/b/deep.txt', 'Main/a/file.txt', 'Main/file.txt'])
    );

    expect(files).toMatchObject([{ fileName: 'file.txt' }]);
    expect([...folders.keys()]).toEqual(['a']);
    expect(folders.get('a')?.files).toMatchObject([{ fileName: 'file.txt' }]);
    expect(folders.get('a')?.folders.get('b')?.files).toMatchObject([
      { fileName: 'deep.txt' },
    ]);
  });

  test('sorts by number and keeps the position from Transmission', () => {
    const { files } = getFolderStructure(
      createFiles(['Main/part 10', 'Main/part 2', 'Main/part 1'])
    );

    expect(files.map(({ fileName, index }) => [fileName, index])).toEqual([
      ['part 1', 2],
      ['part 2', 1],
      ['part 10', 0],
    ]);
  });
});

test('getAllFiles includes the files of nested folders', () => {
  const structure = getFolderStructure(
    createFiles(['Main/a/b/1', 'Main/a/2', 'Main/3'])
  );

  expect(
    getAllFiles(structure)
      .map(({ index }) => index)
      .sort()
  ).toEqual([0, 1, 2]);
});

test('getMainFolder only adds a folder when the torrent has one', () => {
  expect(
    getMainFolder('/downloads', createTorrentFile({ name: 'Main/a/file.txt' }))
  ).toBe('/downloads/Main');
  expect(
    getMainFolder('/downloads', createTorrentFile({ name: 'file.txt' }))
  ).toBe('/downloads');
});
