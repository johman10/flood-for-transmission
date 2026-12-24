import type { HTMLInputAttributes } from 'svelte/elements';
import type { IconName } from '~types/icons';

export type InputAddon = {
  iconName: IconName;
  iconSize: string;
  onclick: () => void;
};

type BaseInputProps = Omit<
  HTMLInputAttributes,
  'type' | 'value' | 'oninput' | 'oninvalid'
> & {
  label?: string;
  hint?: string;
  validationMessage?: string;
  addons?: InputAddon[];
  input?: HTMLInputElement;
};

// `null` represents an empty field
export type TextInputProps = BaseInputProps & {
  type?: 'text' | 'time' | 'url';
  value: string | null;
};

export type NumberInputProps = BaseInputProps & {
  type: 'number';
  value: number | null;
};

export type InputProps = TextInputProps | NumberInputProps;
