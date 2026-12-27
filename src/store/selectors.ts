import { createSelector } from '@reduxjs/toolkit';
import { auditLinkedInJob } from '../domain/auditEngine';
import type { RootState } from './store';

export const selectAuditedJobs = createSelector(
  (state: RootState) => state.jobs.items,
  (state: RootState) => state.filters,
  (items, filters) => items.map((job) => auditLinkedInJob(job, filters))
);

export const selectFeedView = createSelector(
  selectAuditedJobs,
  (state: RootState) => state.filters.strictMode,
  (audited, strictMode) => ({
    visible: audited.filter((a) =>
      strictMode ? a.passesStrictSandbox : a.passesLinkedInDefault
    ),
    total: audited.length,
    conflictsBlocked: audited.filter(
      (a) => a.status === 'conflict' && !a.passesStrictSandbox
    ).length,
    promotedBlocked: audited.filter(
      (a) => a.job.isPromoted && !a.passesStrictSandbox
    ).length,
    audited,
  })
);