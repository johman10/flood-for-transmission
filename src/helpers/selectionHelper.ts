import { alerts, selectedTorrents } from '~helpers/stores';
import { t } from '~helpers/translationHelper';
import type { TorrentId } from '~types/transmission';

// Passes on the torrents that are selected at this moment, if there are any
export const withSelectedTorrents = (
  action: (ids: TorrentId[]) => unknown
): void => {
  const ids = [...selectedTorrents.value];
  if (!ids.length) {
    alerts.add(t('torrentList.nothingSelected'), 'negative');
    return;
  }

  action(ids);
};

// Returns a new set, because the selection is always replaced as a whole
export function updateSelection<Item>(
  selection: ReadonlySet<Item>,
  items: Item[],
  selected: boolean
): ReadonlySet<Item> {
  const newSelection = new Set(selection);
  items.forEach((item) => {
    if (selected) newSelection.add(item);
    else newSelection.delete(item);
  });
  return newSelection;
}
