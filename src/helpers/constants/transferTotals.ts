export const TRANSFER_TOTALS = ['all-time', 'current-session'] as const;

export type TransferTotals = (typeof TRANSFER_TOTALS)[number];

// In milliseconds, first for the old totals to disappear and then for the new
// ones to appear. Together as long as the 0.2s of hovering over the graph.
export const TRANSFER_TOTALS_DURATION = 100;

export const TRANSFER_TOTALS_NAMES = {
  'all-time': 'panel.allTime',
  'current-session': 'panel.currentSession',
} as const satisfies Record<TransferTotals, string>;
