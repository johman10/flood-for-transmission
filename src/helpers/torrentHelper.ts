import { t } from '~helpers/translationHelper';

// Transmission refuses these names
export function getNameError(name: string): string | undefined {
  if (!name) return t('torrentDetails.header.nameEmpty');
  if (name === '.' || name === '..') {
    return t('torrentDetails.header.nameNotAllowed', { name });
  }
  if (name.includes('/')) return t('torrentDetails.header.nameSlash');
}
