import { describe, expect, test, vi } from 'vitest';
import { updateSelection } from '~helpers/selectionHelper';
import { setRpcResult } from '~test/requests';
import { createTorrent } from '~test/torrents';

describe('withSelectedTorrents', () => {
  const load = async () => {
    setRpcResult('torrent_get', {
      torrents: [createTorrent({ id: 1 }), createTorrent({ id: 2 })],
    });
    const stores = await import('~helpers/stores');
    const helper = await import('~helpers/selectionHelper');
    await vi.waitFor(() => expect(stores.torrents.value).toHaveLength(2));
    return { ...stores, ...helper };
  };

  test('passes on the selected torrents', async () => {
    const { alerts, selectedTorrents, withSelectedTorrents } = await load();
    const action = vi.fn();
    selectedTorrents.set([2]);

    withSelectedTorrents(action);

    expect(action).toHaveBeenCalledExactlyOnceWith([2]);
    expect(alerts.list).toEqual([]);
  });

  test('shows a message when nothing is selected', async () => {
    const { alerts, withSelectedTorrents } = await load();
    const action = vi.fn();

    withSelectedTorrents(action);

    expect(action).not.toHaveBeenCalled();
    expect(alerts.list).toMatchObject([{ type: 'negative' }]);
  });
});

describe('updateSelection', () => {
  test('adds and removes items', () => {
    expect(updateSelection(new Set([1, 2]), [2, 3], true)).toEqual(
      new Set([1, 2, 3])
    );
    expect(updateSelection(new Set([1, 2]), [2, 3], false)).toEqual(
      new Set([1])
    );
  });

  test('leaves the current selection as it is', () => {
    const selection = new Set([1]);

    expect(updateSelection(selection, [2], true)).not.toBe(selection);
    expect(selection).toEqual(new Set([1]));
  });
});
