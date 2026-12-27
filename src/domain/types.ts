export type WorkplaceMode = 'onsite' | 'remote' | 'hybrid' | 'unknown';
export type VerificationStatus = 'verified' | 'conflict' | 'unclear';
export type DatePostedWindow = 'any' | 'r86400' | 'r604800' | 'r2592000';

export const WORKPLACE_MODES: WorkplaceMode[] = ['remote', 'hybrid', 'onsite', 'unknown'];

export const LINKEDIN_WT_CODE: Record<WorkplaceMode, string> = {
  onsite: '1',
  remote: '2',
  hybrid: '3',
  unknown: '0',
};

export const CODE_TO_MODE: Record<string, WorkplaceMode> = {
  '1': 'onsite',
  '2': 'remote',
  '3': 'hybrid',
  '0': 'unknown',
};

export const MAX_HOURS_BY_WINDOW: Record<DatePostedWindow, number> = {
  any: Number.POSITIVE_INFINITY,
  r86400: 24,
  r604800: 168,
  r2592000: 720,
};

export interface LinkedInJobListing {
  id: string;
  title: string;
  company: string;
  locationLabel: string;
  taggedMode: WorkplaceMode;
  postedHoursAgo: number;
  easyApply: boolean;
  isPromoted: boolean;
  isRepublished: boolean;
  description: string;
}

export interface FilterState {
  modes: WorkplaceMode[];
  strictMode: boolean;
  datePosted: DatePostedWindow;
  easyApplyOnly: boolean;
  hidePromoted: boolean;
  excludeKeywords: string[];
  query: string;
}

export interface AuditedLinkedInJob {
  job: LinkedInJobListing;
  status: VerificationStatus;
  reasons: string[];
  passesLinkedInDefault: boolean;
  passesStrictSandbox: boolean;
}