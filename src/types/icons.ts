import type { ComponentProps } from 'svelte';
import type { MouseEventHandler } from 'svelte/elements';
import type Icon from '~components/Icon';

export type IconProps = {
  viewBox: string;
  onclick?: MouseEventHandler<SVGSVGElement>;
};

export type IconName = ComponentProps<typeof Icon>['name'];
