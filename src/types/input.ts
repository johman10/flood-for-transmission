import type { HTMLInputAttributes } from 'svelte/elements';
import type { IconName } from '~types/icons';

export type InputAddon = {
  iconName: IconName;
  iconSize: string;
  // Only the icon is visible, this is for screen readers
  label: string;
  onclick: () => void;
};

type BaseInputProps = Omit<
  HTMLInputAttributes,
  'type' | 'value' | 'oninput' | 'oninvalid'
> & {
  label?: string;
  // An empty hint keeps its place, for one that comes and goes
  hint?: string;
  // Shown when the value doesn't match the pattern
  validationMessage?: string;
  // Returns a message when the value is invalid
  validate?: (value: string) => string | undefined;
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
