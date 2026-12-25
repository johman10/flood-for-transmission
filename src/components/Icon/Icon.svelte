<script lang="ts">
  import type { Component } from 'svelte';
  import type { IconName, IconProps } from '~types/icons';
  import Active from './Active.svelte';
  import Add from './Add.svelte';
  import All from './All.svelte';
  import CheckAllIcon from './CheckAllIcon.svelte';
  import CheckboxCheckmark from './CheckboxCheckmark.svelte';
  import Checkmark from './Checkmark.svelte';
  import Chevron from './Chevron.svelte';
  import CircleCheckmarkIcon from './CircleCheckmarkIcon.svelte';
  import CircleExclamationIcon from './CircleExclamationIcon.svelte';
  import Close from './Close.svelte';
  import Completed from './Completed.svelte';
  import Disk from './Disk.svelte';
  import Download from './Download.svelte';
  import DownloadSmall from './DownloadSmall.svelte';
  import DragHandle from './DragHandle.svelte';
  import ErrorIcon from './ErrorIcon.svelte';
  import ETA from './ETA.svelte';
  import File from './File.svelte';
  import Files from './Files.svelte';
  import FolderClosed from './FolderClosed.svelte';
  import FolderOpen from './FolderOpen.svelte';
  import InfinityIcon from './InfinityIcon.svelte';
  import InformationIcon from './InformationIcon.svelte';
  import Limits from './Limits.svelte';
  import MenuIcon from './MenuIcon.svelte';
  import RatioIcon from './RatioIcon.svelte';
  import Remove from './Remove.svelte';
  import Search from './Search.svelte';
  import SeedsIcon from './SeedsIcon.svelte';
  import SettingsIcon from './SettingsIcon.svelte';
  import SpinnerIcon from './SpinnerIcon.svelte';
  import StartIcon from './StartIcon.svelte';
  import StopIcon from './StopIcon.svelte';
  import Upload from './Upload.svelte';

  const iconMap: Record<IconName, Component<IconProps>> = {
    Active,
    Add,
    All,
    CheckAllIcon,
    CheckboxCheckmark,
    Checkmark,
    Chevron,
    CircleCheckmarkIcon,
    CircleExclamationIcon,
    Close,
    Completed,
    Disk,
    Download,
    DownloadSmall,
    DragHandle,
    ErrorIcon,
    ETA,
    File,
    Files,
    FolderClosed,
    FolderOpen,
    InfinityIcon,
    InformationIcon,
    Limits,
    MenuIcon,
    RatioIcon,
    Remove,
    Search,
    SeedsIcon,
    SettingsIcon,
    SpinnerIcon,
    StartIcon,
    StopIcon,
    Upload,
  };

  type Props = Omit<IconProps, 'viewBox'> & {
    viewBox?: string;
    name: IconName;
  };

  let { viewBox = '0 0 60 60', name, onclick }: Props = $props();
  const IconComponent = $derived(iconMap[name]);
</script>

<IconComponent viewBox={viewBox} onclick={onclick} />
