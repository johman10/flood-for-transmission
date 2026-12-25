import type { Session, SessionUpdate } from '~types/transmission';

// `null` represents an empty number field
export type SettingsValues<Column extends keyof SessionUpdate> = {
  [Key in Column]: Session[Key] extends number ? number | null : Session[Key];
};

// Saves the given settings, as far as those changed
export type SaveSettings<Column extends keyof SessionUpdate> = (
  columns: readonly Column[]
) => Promise<void>;
