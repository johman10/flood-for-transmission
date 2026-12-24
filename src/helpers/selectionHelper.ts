import { alerts, selectedTorrents } from '~helpers/stores';
import type { TorrentId } from '~types/transmission';

// Passes on the torrents that are selected at this moment, if there are any
export const withSelectedTorrents = (
  action: (ids: TorrentId[]) => unknown
): void => {
  const ids = [...selectedTorrents.value];
  if (!ids.length) {
    alerts.add('Select at least one torrent to continue', 'negative');
    return;
  }

  action(ids);
};
