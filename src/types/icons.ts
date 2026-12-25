import type { MouseEventHandler } from 'svelte/elements';

export type IconProps = {
  viewBox: string;
  onclick?: MouseEventHandler<SVGSVGElement>;
};

export type IconName =
  | 'Active'
  | 'Add'
  | 'All'
  | 'CheckAllIcon'
  | 'CheckboxCheckmark'
  | 'Checkmark'
  | 'Chevron'
  | 'CircleCheckmarkIcon'
  | 'CircleExclamationIcon'
  | 'Close'
  | 'Completed'
  | 'Disk'
  | 'Download'
  | 'DownloadSmall'
  | 'DragHandle'
  | 'ErrorIcon'
  | 'ETA'
  | 'File'
  | 'Files'
  | 'FolderClosed'
  | 'FolderOpen'
  | 'InfinityIcon'
  | 'InformationIcon'
  | 'Limits'
  | 'MenuIcon'
  | 'RatioIcon'
  | 'Remove'
  | 'Search'
  | 'SeedsIcon'
  | 'SettingsIcon'
  | 'SpinnerIcon'
  | 'StartIcon'
  | 'StopIcon'
  | 'Upload';
