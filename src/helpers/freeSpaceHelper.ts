import { formatSize } from '~helpers/sizeHelper';
import { t } from '~helpers/translationHelper';
import type { FreeSpace, SessionUnits } from '~types/transmission';

export const formatFreeSpace = (
  { size_bytes, total_size }: FreeSpace,
  units: SessionUnits | undefined
): string =>
  t('fields.freeSpace', {
    free: formatSize(size_bytes, units),
    total: formatSize(total_size, units),
  });
