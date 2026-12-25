import { expect, test } from 'vitest';
import { renderComponent } from '~test/component';

const INVALID_MESSAGE = /upload a file that's not a torrent/;

const createFile = (name: string, content = 'content') =>
  new File([content], name, { lastModified: 0 });

const renderFiles = async (props: { multiple?: boolean } = {}) => {
  const initialProps = {
    label: 'Torrents',
    accept: '.torrent, application/x-bittorrent',
    files: [] as File[],
    required: true,
    multiple: true,
    ...props,
  };
  const result = await renderComponent<typeof initialProps>(
    () => import('~components/InputFile'),
    initialProps
  );
  const input = result.getByLabelText<HTMLInputElement>('Torrents');
  const pick = (...files: File[]) => result.user.upload(input, files);
  const getNames = () => result.props.files.map((file) => file.name);
  return { ...result, getNames, input, pick };
};

test('adds the picked files to the earlier ones', async () => {
  const { getByText, getNames, pick } = await renderFiles();

  await pick(createFile('a.torrent'), createFile('b.torrent'));
  await pick(createFile('c.torrent'));

  expect(getNames()).toEqual(['a.torrent', 'b.torrent', 'c.torrent']);
  getByText('c.torrent');
});

test('also accepts a torrent by its type', async () => {
  const { getNames, pick } = await renderFiles();

  await pick(new File([], 'torrent', { type: 'application/x-bittorrent' }));

  expect(getNames()).toEqual(['torrent']);
});

test('replaces the file when only one is allowed', async () => {
  const { getNames, pick } = await renderFiles({ multiple: false });

  await pick(createFile('a.torrent'));
  await pick(createFile('b.torrent'));

  expect(getNames()).toEqual(['b.torrent']);
});

test('refuses everything when one of the files has another type', async () => {
  const { getByText, getNames, pick, queryByText } = await renderFiles();
  await pick(createFile('a.torrent'));

  await pick(createFile('b.torrent'), createFile('photo.jpg'));
  getByText(INVALID_MESSAGE);
  expect(getNames()).toEqual(['a.torrent']);

  await pick(createFile('b.torrent'));
  expect(queryByText(INVALID_MESSAGE)).toBe(null);
  expect(getNames()).toEqual(['a.torrent', 'b.torrent']);
});

test('skips a file that is already there', async () => {
  const { getNames, pick } = await renderFiles();

  await pick(createFile('a.torrent'));
  await pick(createFile('a.torrent'));

  expect(getNames()).toEqual(['a.torrent']);
});

test('keeps different files with the same name', async () => {
  const { getNames, pick } = await renderFiles();

  await pick(createFile('a.torrent', 'short'));
  await pick(createFile('a.torrent', 'a bit longer'));

  expect(getNames()).toEqual(['a.torrent', 'a.torrent']);
});

test('a removed file can be picked again', async () => {
  const { getByRole, getNames, input, pick, user } = await renderFiles();
  const file = createFile('a.torrent');
  await pick(file, createFile('b.torrent'));

  await user.click(getByRole('button', { name: 'Remove a.torrent' }));
  expect(getNames()).toEqual(['b.torrent']);
  // Otherwise a browser doesn't notice that the same file is picked again
  expect(input.value).toBe('');

  await pick(file);
  expect(getNames()).toEqual(['b.torrent', 'a.torrent']);
});

test('is only valid with a file', async () => {
  const { getByRole, input, pick, user } = await renderFiles();
  expect(input.checkValidity()).toBe(false);

  await pick(createFile('a.torrent'));
  expect(input.checkValidity()).toBe(true);

  await user.click(getByRole('button', { name: 'Remove a.torrent' }));
  expect(input.checkValidity()).toBe(false);
});
