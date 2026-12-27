import {
  type AuditedLinkedInJob,
  type FilterState,
  type LinkedInJobListing,
  MAX_HOURS_BY_WINDOW,
  type VerificationStatus,
} from './types';

const NEGATED_ONSITE = /\b(no|zero|without)\s+(on[- ]?site|in[- ]?office)\b/i;
const CONFLICT_SIGNALS =
  /\b(on[- ]?site|in[- ]?office|\d+\s*(?:days?|d)\s*(?:a|per|\/)\s*week|hybrid\s+collaboration)\b/i;

export function auditLinkedInJob(
  job: LinkedInJobListing,
  filters: FilterState
): AuditedLinkedInJob {
  const reasons: string[] = [];
  const searchableText = `${job.title} ${job.locationLabel} ${job.description}`.toLowerCase();

  const conflictMatch = NEGATED_ONSITE.test(job.description)
    ? null
    : job.description.match(CONFLICT_SIGNALS);

  let status: VerificationStatus = 'verified';
  if (job.taggedMode === 'remote' && conflictMatch) {
    status = 'conflict';
    reasons.push(`Remote tag conflicts with "${conflictMatch[0]}" in description`);
  } else if (job.taggedMode === 'unknown') {
    status = 'unclear';
    reasons.push('Missing workplace tag');
  } else if (job.isRepublished && filters.datePosted === 'r86400') {
    status = 'conflict';
    reasons.push('Reposted listing gaming the "Past 24 hours" filter');
  }

  const modeMatch = filters.modes.length === 0 || filters.modes.includes(job.taggedMode);
  const dateMatch = job.postedHoursAgo <= MAX_HOURS_BY_WINDOW[filters.datePosted];
  const easyApplyMatch = !filters.easyApplyOnly || job.easyApply;

  // Simulated LinkedIn default: promoted items bleed through & conflicts are ignored
  const passesLinkedInDefault = job.isPromoted || (modeMatch && dateMatch && easyApplyMatch);

  // Strict sandbox rules
  const blocksConflict =
    filters.strictMode &&
    ((filters.modes.includes('remote') && status === 'conflict') ||
      (filters.datePosted === 'r86400' && job.isRepublished));
  const blocksUnclear = filters.strictMode && status === 'unclear';
  const blocksPromoted = filters.hidePromoted && job.isPromoted;
  const excludedKw = filters.excludeKeywords.find((kw) =>
    searchableText.includes(kw.toLowerCase())
  );
  const q = filters.query.trim().toLowerCase();
  const matchesQuery = !q || searchableText.includes(q);

  if (!modeMatch) reasons.push(`Workplace mode "${job.taggedMode}" excluded`);
  if (!dateMatch) reasons.push('Outside selected Date Posted window');
  if (!easyApplyMatch) reasons.push('Not an Easy Apply listing');
  if (blocksConflict) reasons.push('Blocked: Strict conflict guard');
  if (blocksUnclear) reasons.push('Blocked: Missing workplace metadata');
  if (blocksPromoted) reasons.push('Blocked: Promoted / Sponsored listing');
  if (excludedKw) reasons.push(`Blocked: Excluded keyword "${excludedKw}"`);
  if (!matchesQuery) reasons.push('Query mismatch');

  const passesStrictSandbox =
    modeMatch &&
    dateMatch &&
    easyApplyMatch &&
    !blocksConflict &&
    !blocksUnclear &&
    !blocksPromoted &&
    !excludedKw &&
    matchesQuery;

  return {
    job,
    status,
    reasons,
    passesLinkedInDefault,
    passesStrictSandbox,
  };
}