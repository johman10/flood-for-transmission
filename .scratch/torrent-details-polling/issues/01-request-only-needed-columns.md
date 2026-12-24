# Request only the columns the open tab needs in the torrent details modal

Status: needs-triage

## Problem

While the torrent details modal is open, the `torrentDetails` store requests every column in `TRANSMISSION_COLUMN` once a second, whichever tab is showing. That includes the large lists: `files`, `file_stats`, `peers`, `trackers` and `tracker_stats`. For a torrent with thousands of files, the full file list is sent and parsed every second even on the Details tab.

The effect on response size and time has not been measured yet.

## Proposal

Request the columns used by the header plus those of the open tab.

| Part | Columns |
| --- | --- |
| Header (always visible) | name, status, priority, rates, transferred amounts, ratio, ETA, progress, and `error` for the status class |
| Details | the settings and general fields it shows, no large lists |
| Files | `files`, `file_stats`, `download_dir` |
| Peers | `peers` |
| Trackers | `trackers` |

`id` is always needed. Confirm the exact lists against the components, including the renderers used by the header. No component in the modal directly references `tracker_stats`, `tracker_list` or `magnet_link`, so those can probably be dropped.

## Watch out for

- **Merge responses.** The store replaces its state with each response. With partial responses, that would drop the columns of the other tabs.
- **Switching tabs.** Fetch right away instead of waiting for the next poll, and show a loading state until the tab's columns have arrived. The modal currently treats any data as fully loaded, and Trackers reads `trackers.length` without a fallback.
- **Outdated responses.** Ignore a response for the previous tab if it would overwrite newer data. `#pollingGeneration` already does this between torrents.
- **Renaming.** `rename` in `Header.svelte` also updates `files`, which may not be loaded.
- **Undoing failed changes.** `setPriority`, `setTrackers` and `setDetails` restore the whole earlier torrent on failure, which could bring back old values from other tabs.
- **State.** The store uses `$state.raw`, so always assign a new object and never edit the current one.

## Done when

- With the Details tab open, requests contain none of the large lists.
- Each tab requests only its own columns plus the header's.
- Switching tabs loads the new data immediately, without errors or showing another tab's loading state as empty content.
- Renaming, priority, tracker and detail changes still work, and are undone when the request fails.
- Response size before and after is recorded here for a torrent with many files.

## Timing

Pick this up during or after the Svelte 5 migration of the store-using components, when the details modal is converted. The app does not build on `upgrade-to-svelte-5` until then.

## References

- `src/helpers/stores/torrentDetails.svelte.ts`
- `src/components/Modal/TorrentDetail/`
- `src/helpers/stores/torrents.svelte.ts` tracks which columns were fetched, a possible example to follow
