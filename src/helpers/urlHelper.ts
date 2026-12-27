import { PATH_VALIDATION_REGEX } from '~helpers/constants/paths';

const TORRENT_HASH_REGEX = /^[\da-f]{40}$/i;
const ABSOLUTE_PATH_REGEX = new RegExp(PATH_VALIDATION_REGEX);

export const isAbsolutePath = (value: string): boolean =>
  ABSOLUTE_PATH_REGEX.test(value);

// Magnet links and the protocols from which Transmission can download a torrent
const SUPPORTED_PROTOCOLS = ['magnet:', 'http:', 'https:', 'ftp:', 'sftp:'];

// Returns the value to add the torrent with, or undefined if the input is not
// supported. Paths refer to files on the machine that runs Transmission.
export const getTorrentUrl = (input: string): string | undefined => {
  const value = input.trim();

  if (TORRENT_HASH_REGEX.test(value)) return `magnet:?xt=urn:btih:${value}`;
  if (isAbsolutePath(value)) return value;

  const isSupportedUrl =
    URL.canParse(value) &&
    SUPPORTED_PROTOCOLS.includes(new URL(value).protocol);
  return isSupportedUrl ? value : undefined;
};
