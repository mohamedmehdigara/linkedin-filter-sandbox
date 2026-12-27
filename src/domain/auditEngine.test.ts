import { describe, expect, it } from 'vitest';
import { auditLinkedInJob } from './auditEngine';
import type { FilterState, LinkedInJobListing } from './types';

const BASE_FILTERS: FilterState = {
  modes: ['remote'],
  strictMode: true,
  datePosted: 'any',
  easyApplyOnly: false,
  hidePromoted: true,
  excludeKeywords: [],
  query: '',
};

describe('auditLinkedInJob', () => {
  it('blocks Remote-tagged jobs with in-office requirements in strict mode', () => {
    const job: LinkedInJobListing = {
      id: '1',
      title: 'Dev',
      company: 'Co',
      locationLabel: 'Remote',
      taggedMode: 'remote',
      postedHoursAgo: 4,
      easyApply: true,
      isPromoted: false,
      isRepublished: false,
      description: 'Requires 3 days a week in office.',
    };
    const res = auditLinkedInJob(job, BASE_FILTERS);
    expect(res.status).toBe('conflict');
    expect(res.passesLinkedInDefault).toBe(true);
    expect(res.passesStrictSandbox).toBe(false);
  });
});