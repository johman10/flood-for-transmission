export const countTorrents = (count: number): string =>
  `${count} ${count === 1 ? 'torrent' : 'torrents'}`;

// Transmission refuses these names
export function getNameError(name: string): string | undefined {
  if (!name) return "The name can't be empty.";
  if (name === '.' || name === '..') return `The name can't be "${name}".`;
  if (name.includes('/')) return "The name can't contain a slash.";
}
