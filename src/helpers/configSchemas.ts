import { z } from 'zod';
import {
  UI_COLUMN,
  type UiColumnId,
  type UiColumnLabel,
} from '~helpers/constants/columns';

const uiColumnValues = Object.values(UI_COLUMN);
const uiColumnIds = new Set<number>(uiColumnValues.map((column) => column.id));
const uiColumnLabels = uiColumnValues.map((column) => column.label) as [
  UiColumnLabel,
  ...UiColumnLabel[],
];

export const panelShownSchema = z.boolean();
export const switchColorsSchema = z.boolean();
export const wrapHeaderSchema = z.boolean();
export const showDiskUsageSchema = z.boolean();
export const notation24hSchema = z.boolean();
export const darkModeSchema = z.enum(['auto', 'enabled', 'disabled']);
export const sortDirectionSchema = z.enum(['asc', 'desc']);
export const sortingSchema = z.object({
  id: z.number(),
  direction: sortDirectionSchema,
});
export const commonPathSchema = z
  .array(z.string())
  .transform((paths) => [...new Set(paths.filter(Boolean))]);
export const unknownRecordSchema = z.record(z.string(), z.unknown());
export const uiColumnIdSchema = z
  .number()
  .refine((id): id is UiColumnId => uiColumnIds.has(id));
export const uiColumnLabelSchema = z.enum(uiColumnLabels);
export const columnWidthSchema = z.number();
export const columnEnabledSchema = z.boolean();

export const uiColumnSchema = z.strictObject({
  id: uiColumnIdSchema,
  label: uiColumnLabelSchema,
  width: columnWidthSchema,
  enabled: columnEnabledSchema,
});

export type UiColumn = z.output<typeof uiColumnSchema>;
export type Sorting = z.output<typeof sortingSchema>;

export const configurationSchema = z.strictObject({
  DARK_MODE: darkModeSchema,
  SWITCH_COLORS: switchColorsSchema,
  NOTATION_24H: notation24hSchema,
  WRAP_HEADER: wrapHeaderSchema,
  COMMON_PATH: commonPathSchema,
  COLUMNS: z.array(uiColumnSchema),
  SORTING: sortingSchema,
  SHOW_DISK_USAGE: showDiskUsageSchema,
});

export type Configuration = z.output<typeof configurationSchema>;
