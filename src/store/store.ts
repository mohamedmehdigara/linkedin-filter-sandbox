// src/store/store.ts
import { configureStore } from '@reduxjs/toolkit';
import { parseFiltersFromSearch } from '../domain/urlCodec';
import filtersReducer, { DEFAULT_FILTERS } from './filtersSlice';
import jobsReducer from './jobsSlice';
import { urlSyncListener } from './listenerMiddleware';

const preloadedFilters =
  typeof window !== 'undefined'
    ? parseFiltersFromSearch(window.location.search, DEFAULT_FILTERS)
    : DEFAULT_FILTERS;

export const store = configureStore({
  reducer: {
    jobs: jobsReducer,
    filters: filtersReducer,
  },
  preloadedState: {
    filters: preloadedFilters,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().prepend(urlSyncListener.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;