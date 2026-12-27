<script lang="ts">
  import { fade } from 'svelte/transition';
  import { scaleLinear } from 'd3-scale';
  import { line, area, curveMonotoneX } from 'd3-shape';
  import { max } from 'd3-array';
  import type { MouseEventHandler } from 'svelte/elements';
  import { rateData, session, torrents, transferTotals } from '~helpers/stores';
  import Icon from '~components/Icon';
  import Bytes from '~components/Graph/Bytes.svelte';
  import SpeedLimit from '~components/Graph/SpeedLimit.svelte';
  import {
    TRANSFER_TOTALS_DURATION,
    TRANSFER_TOTALS_NAMES,
  } from '~helpers/constants/transferTotals';
  import { t } from '~helpers/translationHelper';
  import { relativeTime } from '~helpers/timeHelper';
  import { getSpeed } from '~helpers/sizeHelper';
  import { SESSION_COLUMN } from '~helpers/constants/columns';

  const WIDTH = 240;
  const HEIGHT = 150;
  const MARGIN = 10;

  const id = $props.id();
  const uploadGradientId = `${id}-upload`;
  const downloadGradientId = `${id}-download`;

  let hovering = $state(false);
  // Kept after hovering, so that the circles fade out where they are
  let mouseX = $state(0);

  const { upload, download, timestamps } = $derived(rateData.value);

  // Clamped, because the mouse can be outside of the range of the data
  const xScale = $derived(
    scaleLinear()
      .domain([0, download.length - 1])
      .range([0, WIDTH])
      .clamp(true)
  );
  const yScale = $derived(
    scaleLinear()
      .domain([0, max([...download, ...upload]) || 1])
      .range([HEIGHT - MARGIN, MARGIN])
  );

  const linePath = $derived(
    line<number>()
      .x((_, index) => xScale(index))
      .y((speed) => yScale(speed))
      .curve(curveMonotoneX)
  );
  const areaPath = $derived(
    area<number>()
      .x((_, index) => xScale(index))
      .y0(HEIGHT)
      .y1((speed) => yScale(speed))
      .curve(curveMonotoneX)
  );

  const hoverPoint = $derived(xScale.invert(mouseX));
  const hoverUpload = $derived(getSpeedAt(upload, hoverPoint));
  const hoverDownload = $derived(getSpeedAt(download, hoverPoint));
  const hoverTimestamp = $derived(timestamps[Math.round(hoverPoint)]);

  const units = $derived(session.value?.[SESSION_COLUMN.UNITS]);
  const displayUpload = $derived(
    getSpeed(hovering ? hoverUpload : torrents.totalRate.upload, units)
  );
  const displayDownload = $derived(
    getSpeed(hovering ? hoverDownload : torrents.totalRate.download, units)
  );

  // The mouse is mostly in between two data points
  function getSpeedAt(speeds: number[], point: number): number {
    const lowerSpeed = speeds[Math.floor(point)];
    const upperSpeed = speeds[Math.ceil(point)];
    return lowerSpeed + (upperSpeed - lowerSpeed) * (point % 1);
  }

  const getCircleTransform = (speed: number) =>
    `translate(${xScale(hoverPoint)},${yScale(speed)})`;

  const handleMouseMove: MouseEventHandler<SVGSVGElement> = (event) => {
    hovering = true;
    mouseX = event.clientX - event.currentTarget.getBoundingClientRect().left;
  };

  const handleMouseLeave = () => {
    hovering = false;
  };
</script>

<div class="rates">
  <div class="rate rate--download">
    <Icon name="Download" />
    <div class="data">
      <div class="speed speed--download">
        {displayDownload.value}
        <span class="speed__size">{displayDownload.size}</span>
      </div>
      <Bytes direction="download" />
      <SpeedLimit direction="download" />
    </div>
  </div>
  <div class="rate rate--upload">
    <Icon name="Upload" />
    <div class="data">
      <div class="speed speed--upload">
        {displayUpload.value}
        <span class="speed__size">{displayUpload.size}</span>
      </div>
      <Bytes direction="upload" />
      <SpeedLimit direction="upload" />
    </div>
  </div>
  <div class="caption totals">
    {#each [transferTotals.value] as totals (totals)}
      <span
        in:fade={{
          duration: TRANSFER_TOTALS_DURATION,
          delay: TRANSFER_TOTALS_DURATION,
        }}
        out:fade={{ duration: TRANSFER_TOTALS_DURATION }}
      >
        {t(TRANSFER_TOTALS_NAMES[totals])}
      </span>
    {/each}
  </div>
  <div class={['caption timestamp', { 'timestamp--active': hovering }]}>
    {relativeTime(hoverTimestamp)}
  </div>
</div>

<svg
  class="graph"
  onmousemove={handleMouseMove}
  onmouseleave={handleMouseLeave}
>
  <defs>
    <linearGradient id={uploadGradientId} x1="0%" y1="0%" x2="0%" y2="100%">
      <stop class="top upload" offset="0%"></stop>
      <stop class="bottom upload" offset="100%"></stop>
    </linearGradient>
    <linearGradient id={downloadGradientId} x1="0%" y1="0%" x2="0%" y2="100%">
      <stop class="top download" offset="0%"></stop>
      <stop class="bottom download" offset="100%"></stop>
    </linearGradient>
  </defs>
  <path fill="url(#{downloadGradientId})" d={areaPath(download)}></path>
  <path fill="url(#{uploadGradientId})" d={areaPath(upload)}></path>
  <path class="line line--download" d={linePath(download)}></path>
  <path class="line line--upload" d={linePath(upload)}></path>
  <circle
    r="2.5"
    class={['circle circle--download', { 'circle--active': hovering }]}
    transform={getCircleTransform(hoverDownload)}
  ></circle>
  <circle
    r="2.5"
    class={['circle circle--upload', { 'circle--active': hovering }]}
    transform={getCircleTransform(hoverUpload)}
  ></circle>
</svg>

<style>
  .rates {
    display: grid;
    grid-template:
      'rate-download rate-upload' auto
      'caption caption' auto / 1fr 1fr;
    font-size: 12px;
    padding: 0 10px;
    line-height: 1;
  }

  .rate--download {
    grid-area: rate-download;
  }

  .rate--upload {
    grid-area: rate-upload;
  }

  .rate {
    display: flex;
    flex-grow: 1;
    flex-shrink: 0;
  }

  .rate > :global(.icon) {
    display: block;
    opacity: 0.375;
    min-width: 20px;
    height: 20px;
  }

  .rate--download > :global(.icon) {
    fill: var(--color-download);
  }

  .rate--upload > :global(.icon) {
    fill: var(--color-upload);
  }

  .data {
    display: grid;
    grid-template:
      'speed speed speed' 26px
      'bytes limit -' auto / 1fr fit-content(20px) 1fr;
    column-gap: 5px;
    row-gap: 1px;
  }

  .speed {
    grid-area: speed;
    font-size: 24px;
    letter-spacing: -0.5px;
  }

  .speed--download {
    color: var(--color-download);
  }

  .speed--upload {
    color: var(--color-upload);
  }

  .speed__size {
    font-size: 16px;
    opacity: 0.5;
  }

  .caption {
    grid-area: caption;
    color: var(--color-graph-text);
    font-style: italic;
    text-align: center;
    width: 100%;
    transition: opacity 0.2s;
    opacity: 0;
    /* Over the top of the graph, to not take extra space */
    margin: 5px 0 -13px;
    /* The graph needs the mouse */
    pointer-events: none;
  }

  .totals {
    display: grid;
  }

  /* The old and new text are in the same place */
  .totals > span {
    grid-area: 1 / 1;
  }

  .timestamp--active,
  .rates:has(:global(.bytes:hover, .bytes:focus-visible)) .totals {
    opacity: 1;
  }

  .graph {
    width: 100%;
  }

  stop.download {
    stop-color: var(--color-download);
  }

  stop.upload {
    stop-color: var(--color-upload);
  }

  stop.top {
    stop-opacity: 0.2;
  }

  stop.bottom {
    stop-opacity: 0;
  }

  .line {
    stroke-opacity: 0.5;
    stroke-width: 2px;
    fill: transparent;
  }

  .line--upload {
    stroke: var(--color-upload);
  }

  .line--download {
    stroke: var(--color-download);
  }

  .circle--download {
    fill: var(--color-download);
  }

  .circle--upload {
    fill: var(--color-upload);
  }

  .circle {
    transition: opacity 0.2s;
    opacity: 0;
  }

  .circle--active {
    opacity: 1;
  }
</style>
