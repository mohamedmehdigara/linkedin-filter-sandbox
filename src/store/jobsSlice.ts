import { createSlice } from '@reduxjs/toolkit';
import { MOCK_JOBS } from '../data/mockJobs';
import type { LinkedInJobListing } from '../domain/types';

interface JobsState {
  items: LinkedInJobListing[];
}

const initialState: JobsState = { items: MOCK_JOBS };

export const jobsSlice = createSlice({
  name: 'jobs',
  initialState,
  reducers: {},
});

export default jobsSlice.reducer;