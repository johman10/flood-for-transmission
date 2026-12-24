import type { Session, SessionUpdate } from '~types/transmission';

// `null` represents an empty number field
export type SettingsValues<Column extends keyof SessionUpdate> = {
  [Key in Column]: Session[Key] extends number ? number | null : Session[Key];
};
