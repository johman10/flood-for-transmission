export const countTorrents = (count: number): string =>
  `${count} ${count === 1 ? 'torrent' : 'torrents'}`;
