import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { DatePostedWindow, FilterState, WorkplaceMode } from '../domain/types';

export const DEFAULT_FILTERS: FilterState = {
  modes: ['remote'],
  strictMode: true,
  datePosted: 'any',
  easyApplyOnly: false,
  hidePromoted: true,
  excludeKeywords: ['relocate'],
  query: '',
};

export const filtersSlice = createSlice({
  name: 'filters',
  initialState: DEFAULT_FILTERS,
  reducers: {
    toggleMode(state, action: PayloadAction<WorkplaceMode>) {
      const m = action.payload;
      state.modes = state.modes.includes(m)
        ? state.modes.filter((x) => x !== m)
        : [...state.modes, m];
    },
    setStrictMode(state, action: PayloadAction<boolean>) {
      state.strictMode = action.payload;
    },
    setDatePosted(state, action: PayloadAction<DatePostedWindow>) {
      state.datePosted = action.payload;
    },
    toggleEasyApply(state) {
      state.easyApplyOnly = !state.easyApplyOnly;
    },
    toggleHidePromoted(state) {
      state.hidePromoted = !state.hidePromoted;
    },
    setQuery(state, action: PayloadAction<string>) {
      state.query = action.payload;
    },
    addExcludeKeyword(state, action: PayloadAction<string>) {
      const kw = action.payload.trim().toLowerCase();
      if (kw && !state.excludeKeywords.includes(kw)) state.excludeKeywords.push(kw);
    },
    removeExcludeKeyword(state, action: PayloadAction<string>) {
      state.excludeKeywords = state.excludeKeywords.filter((k) => k !== action.payload);
    },
    resetFilters() {
      return {
        modes: [],
        strictMode: false,
        datePosted: 'any' as DatePostedWindow,
        easyApplyOnly: false,
        hidePromoted: false,
        excludeKeywords: [],
        query: '',
      };
    },
  },
});

export const {
  toggleMode,
  setStrictMode,
  setDatePosted,
  toggleEasyApply,
  toggleHidePromoted,
  setQuery,
  addExcludeKeyword,
  removeExcludeKeyword,
  resetFilters,
} = filtersSlice.actions;

export default filtersSlice.reducer;