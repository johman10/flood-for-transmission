import type { MouseEventHandler } from 'svelte/elements';

export type IconProps = {
  viewBox: string;
  onclick?: MouseEventHandler<SVGSVGElement>;
};
