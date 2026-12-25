import type { Component } from 'svelte';
import {
  TextRenderer,
  ProgressRenderer,
  DateRenderer,
  SizeRenderer,
  ConnectionRenderer,
  ArrivalRenderer,
  BooleanRenderer,
  LabelRenderer,
} from '~components/TorrentList/Renderers';
import type { TorrentStatusClass } from '~helpers/classHelper';
import {
  TRANSMISSION_COLUMN,
  UI_COLUMN,
  type UiColumnId,
} from '~helpers/constants/columns';
import { STATUSES } from '~helpers/constants/statuses';
import { getProgress } from '~helpers/progressHelper';
import { formatRatio } from '~helpers/ratioHelper';
import { getHighestPeerCount, trackerStripper } from '~helpers/trackerHelper';
import type { SessionUnits, Torrent } from '~types/transmission';

type CellContext = {
  torrent: Torrent;
  torrentStatusClass: TorrentStatusClass;
  units: SessionUnits | undefined;
};

type Cell = {
  component: Component<Record<string, unknown>>;
  getProps: (context: CellContext) => Record<string, unknown>;
};

// Makes sure that the props belong to the component, before their type is lost
const cell = <Props extends object>(
  component: Component<Props>,
  getProps: (context: CellContext) => Props
): Cell => ({ component, getProps }) as unknown as Cell;

const textCell = (
  getValue: (torrent: Torrent) => string | number | undefined,
  size?: 'normal' | 'big'
): Cell =>
  cell(TextRenderer, ({ torrent, torrentStatusClass }) => ({
    value: getValue(torrent),
    torrentStatusClass,
    size,
  }));

const sizeCell = (
  getValue: (torrent: Torrent) => number | undefined,
  options: { isSpeed?: boolean; isUpload?: boolean } = {}
): Cell =>
  cell(SizeRenderer, ({ torrent, torrentStatusClass, units }) => ({
    value: getValue(torrent),
    torrentStatusClass,
    units,
    ...options,
  }));

const dateCell = (getValue: (torrent: Torrent) => number | undefined): Cell =>
  cell(DateRenderer, ({ torrent }) => ({ value: getValue(torrent) }));

const getTrackers = (torrent: Torrent): string => {
  const trackers = torrent[TRANSMISSION_COLUMN.TRACKERS]
    .map(({ announce }) => trackerStripper(announce))
    .filter((tracker) => tracker !== null);
  return [...new Set(trackers)].sort().join(', ');
};

const getRatio = (torrent: Torrent): string | undefined => {
  const ratio = torrent[TRANSMISSION_COLUMN.RATIO];
  return ratio === undefined ? undefined : formatRatio(ratio);
};

export const CELLS: Record<UiColumnId, Cell> = {
  [UI_COLUMN.ACTIVITY.id]: dateCell(
    (torrent) => torrent[TRANSMISSION_COLUMN.ACTIVITY_DATE]
  ),
  [UI_COLUMN.ADDED.id]: dateCell(
    (torrent) => torrent[TRANSMISSION_COLUMN.ADDED]
  ),
  [UI_COLUMN.BASE_PATH.id]: textCell(
    (torrent) => torrent[TRANSMISSION_COLUMN.DOWNLOAD_DIR]
  ),
  [UI_COLUMN.COMMENT.id]: textCell(
    (torrent) => torrent[TRANSMISSION_COLUMN.COMMENT]
  ),
  [UI_COLUMN.CREATION_DATE.id]: dateCell(
    (torrent) => torrent[TRANSMISSION_COLUMN.CREATED]
  ),
  [UI_COLUMN.DONE.id]: dateCell((torrent) => torrent[TRANSMISSION_COLUMN.DONE]),
  [UI_COLUMN.DOWNLOAD_SPEED.id]: sizeCell(
    (torrent) => torrent[TRANSMISSION_COLUMN.DOWNLOAD_RATE],
    { isSpeed: true }
  ),
  [UI_COLUMN.DOWNLOADED.id]: sizeCell(
    (torrent) => torrent[TRANSMISSION_COLUMN.DOWNLOADED]
  ),
  [UI_COLUMN.ERROR.id]: textCell(
    (torrent) => torrent[TRANSMISSION_COLUMN.ERROR_STRING]
  ),
  [UI_COLUMN.ETA.id]: cell(ArrivalRenderer, ({ torrent }) => ({
    value: torrent[TRANSMISSION_COLUMN.ETA],
  })),
  [UI_COLUMN.FILE_SIZE.id]: sizeCell(
    (torrent) => torrent[TRANSMISSION_COLUMN.SIZE]
  ),
  [UI_COLUMN.HASH.id]: textCell((torrent) => torrent[TRANSMISSION_COLUMN.HASH]),
  [UI_COLUMN.LABELS.id]: cell(
    LabelRenderer,
    ({ torrent, torrentStatusClass }) => ({
      value: torrent[TRANSMISSION_COLUMN.LABELS],
      torrentStatusClass,
    })
  ),
  [UI_COLUMN.NAME.id]: textCell(
    (torrent) => torrent[TRANSMISSION_COLUMN.NAME],
    'big'
  ),
  [UI_COLUMN.PEERS.id]: cell(ConnectionRenderer, ({ torrent }) => ({
    value: torrent[TRANSMISSION_COLUMN.DOWNLOADING_FROM],
    connected: torrent[TRANSMISSION_COLUMN.PEERS_CONNECTED],
  })),
  [UI_COLUMN.PERCENT_COMPLETE.id]: textCell(
    (torrent) => `${Math.round(getProgress(torrent) * 10_000) / 100}%`
  ),
  [UI_COLUMN.PRIVATE.id]: cell(BooleanRenderer, ({ torrent }) => ({
    value: torrent[TRANSMISSION_COLUMN.PRIVATE],
  })),
  [UI_COLUMN.PROGRESS_BAR.id]: cell(
    ProgressRenderer,
    ({ torrent, torrentStatusClass }) => ({ torrent, torrentStatusClass })
  ),
  [UI_COLUMN.QUEUE_POSITION.id]: textCell(
    (torrent) => torrent[TRANSMISSION_COLUMN.QUEUE_POSITION]
  ),
  [UI_COLUMN.RATIO.id]: textCell(getRatio),
  [UI_COLUMN.SEEDS.id]: cell(ConnectionRenderer, ({ torrent }) => ({
    value: torrent[TRANSMISSION_COLUMN.SEEDING_TO],
    connected: torrent[TRANSMISSION_COLUMN.PEERS_CONNECTED],
  })),
  [UI_COLUMN.STATUS.id]: textCell(
    (torrent) => STATUSES[torrent[TRANSMISSION_COLUMN.STATUS]]
  ),
  [UI_COLUMN.TOTAL_LEECHERS.id]: textCell(
    (torrent) =>
      getHighestPeerCount(
        torrent[TRANSMISSION_COLUMN.TRACKER_STATS],
        'leecher_count'
      ) ?? '-'
  ),
  [UI_COLUMN.TOTAL_SEEDERS.id]: textCell(
    (torrent) =>
      getHighestPeerCount(
        torrent[TRANSMISSION_COLUMN.TRACKER_STATS],
        'seeder_count'
      ) ?? '-'
  ),
  [UI_COLUMN.TRACKERS.id]: textCell(getTrackers),
  [UI_COLUMN.UPLOAD_SPEED.id]: sizeCell(
    (torrent) => torrent[TRANSMISSION_COLUMN.UPLOAD_RATE],
    { isSpeed: true, isUpload: true }
  ),
  [UI_COLUMN.UPLOADED.id]: sizeCell(
    (torrent) => torrent[TRANSMISSION_COLUMN.UPLOADED]
  ),
};
