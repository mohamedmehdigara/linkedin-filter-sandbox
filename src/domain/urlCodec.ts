import {
  CODE_TO_MODE,
  type DatePostedWindow,
  type FilterState,
  LINKEDIN_WT_CODE,
  type WorkplaceMode,
} from './types';

const VALID_DATES: DatePostedWindow[] = ['any', 'r86400', 'r604800', 'r2592000'];

export function parseFiltersFromSearch(search: string, fallback: FilterState): FilterState {
  const params = new URLSearchParams(search);

  const rawWt = params.get('f_WT');
  const modes = rawWt
    ? rawWt
        .split(',')
        .map((code) => CODE_TO_MODE[code])
        .filter((mode): mode is WorkplaceMode => Boolean(mode))
    : fallback.modes;

  const rawDate = params.get('f_TPR') as DatePostedWindow | null;
  const datePosted = rawDate && VALID_DATES.includes(rawDate) ? rawDate : fallback.datePosted;

  const easyApplyOnly = params.get('f_AL') === 'true' ? true : fallback.easyApplyOnly;

  const rawHidePromoted = params.get('hidePromoted');
  const hidePromoted =
    rawHidePromoted === null ? fallback.hidePromoted : rawHidePromoted === '1';

  const rawStrict = params.get('strict');
  const strictMode = rawStrict === null ? fallback.strictMode : rawStrict === '1';

  const query = params.get('keywords') ?? fallback.query;

  const rawExclude = params.get('exclude');
  const excludeKeywords =
    rawExclude === null
      ? fallback.excludeKeywords
      : rawExclude
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean);

  return {
    modes,
    strictMode,
    datePosted,
    easyApplyOnly,
    hidePromoted,
    excludeKeywords,
    query,
  };
}

export function serializeFiltersToSearch(filters: FilterState): string {
  const params = new URLSearchParams();
  if (filters.modes.length) {
    params.set('f_WT', filters.modes.map((m) => LINKEDIN_WT_CODE[m]).join(','));
  }
  if (filters.datePosted !== 'any') params.set('f_TPR', filters.datePosted);
  if (filters.easyApplyOnly) params.set('f_AL', 'true');
  if (filters.hidePromoted) params.set('hidePromoted', '1');
  params.set('strict', filters.strictMode ? '1' : '0');
  if (filters.excludeKeywords.length) {
    params.set('exclude', filters.excludeKeywords.join(','));
  }
  if (filters.query.trim()) params.set('keywords', filters.query.trim());

  const qs = params.toString();
  return qs ? `?${qs}` : '';
}