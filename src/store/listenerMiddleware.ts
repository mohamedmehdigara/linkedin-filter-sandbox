import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';
import { serializeFiltersToSearch } from '../domain/urlCodec';
import {
  addExcludeKeyword,
  removeExcludeKeyword,
  resetFilters,
  setDatePosted,
  setQuery,
  setStrictMode,
  toggleEasyApply,
  toggleHidePromoted,
  toggleMode,
} from './filtersSlice';
import type { RootState } from './store';

export const urlSyncListener = createListenerMiddleware();

urlSyncListener.startListening({
  matcher: isAnyOf(
    toggleMode,
    setStrictMode,
    setDatePosted,
    toggleEasyApply,
    toggleHidePromoted,
    setQuery,
    addExcludeKeyword,
    removeExcludeKeyword,
    resetFilters
  ),
  effect: (_action, api) => {
    const state = api.getState() as RootState;
    const qs = serializeFiltersToSearch(state.filters);
    window.history.replaceState(null, '', `${window.location.pathname}${qs}`);
  },
});