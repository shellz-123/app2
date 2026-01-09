import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { Job } from '../../types';
import jobService from '../../services/jobService';

interface JobsState {
  allJobs: Job[];
  matchedJobs: Job[];
  savedJobs: string[];
  currentJob: Job | null;
  isLoading: boolean;
  error: string | null;
  filterLocation: string | null;
  filterExperienceLevel: string | null;
  filterRemote: boolean | null;
  searchQuery: string;
}

const initialState: JobsState = {
  allJobs: [],
  matchedJobs: [],
  savedJobs: [],
  currentJob: null,
  isLoading: false,
  error: null,
  filterLocation: null,
  filterExperienceLevel: null,
  filterRemote: null,
  searchQuery: '',
};

/**
 * Load all jobs from the service
 */
export const loadJobs = createAsyncThunk(
  'jobs/loadJobs',
  async (_, { rejectWithValue }) => {
    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const jobs = jobService.getAllJobs();
      console.log(`✅ Loaded ${jobs.length} Philippine IT jobs`);
      
      return jobs;
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : 'Failed to load jobs'
      );
    }
  }
);

/**
 * Get matched jobs based on user skills
 */
export const getMatchedJobs = createAsyncThunk(
  'jobs/getMatchedJobs',
  async (
    {
      userSkills,
      targetRole,
      experienceLevel,
    }: {
      userSkills: string[];
      targetRole?: string;
      experienceLevel?: string;
    },
    { rejectWithValue }
  ) => {
    try {
      await new Promise(resolve => setTimeout(resolve, 200));
      
      const matched = jobService.getMatchedJobs(
        userSkills,
        targetRole,
        experienceLevel
      );
      
      console.log(`✅ Found ${matched.length} matched jobs`);
      return matched;
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : 'Failed to get matched jobs'
      );
    }
  }
);

/**
 * Search jobs
 */
export const searchJobs = createAsyncThunk(
  'jobs/searchJobs',
  async (query: string, { rejectWithValue }) => {
    try {
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const results = jobService.searchJobs(query);
      console.log(`✅ Found ${results.length} jobs for query: "${query}"`);
      
      return results;
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : 'Failed to search jobs'
      );
    }
  }
);

/**
 * Get skill gaps for a specific job
 */
export const getSkillGaps = createAsyncThunk(
  'jobs/getSkillGaps',
  async (
    { job, userSkills }: { job: Job; userSkills: string[] },
    { rejectWithValue }
  ) => {
    try {
      const gaps = jobService.getSkillGapsForJob(job, userSkills);
      console.log(`✅ Identified skill gaps for: ${job.title}`);
      
      return { jobId: job.id, gaps };
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : 'Failed to get skill gaps'
      );
    }
  }
);

const jobsSlice = createSlice({
  name: 'jobs',
  initialState,
  reducers: {
    setJobs: (state, action: PayloadAction<Job[]>) => {
      state.allJobs = action.payload;
    },

    setMatchedJobs: (state, action: PayloadAction<Job[]>) => {
      state.matchedJobs = action.payload;
    },

    setCurrentJob: (state, action: PayloadAction<Job | null>) => {
      state.currentJob = action.payload;
    },

    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },

    setFilterLocation: (state, action: PayloadAction<string | null>) => {
      state.filterLocation = action.payload;
    },

    setFilterExperienceLevel: (state, action: PayloadAction<string | null>) => {
      state.filterExperienceLevel = action.payload;
    },

    setFilterRemote: (state, action: PayloadAction<boolean | null>) => {
      state.filterRemote = action.payload;
    },

    toggleSaveJob: (state, action: PayloadAction<string>) => {
      const index = state.savedJobs.indexOf(action.payload);
      if (index > -1) {
        state.savedJobs.splice(index, 1);
        console.log(`✅ Removed job from saved: ${action.payload}`);
      } else {
        state.savedJobs.push(action.payload);
        console.log(`✅ Saved job: ${action.payload}`);
      }
    },

    clearError: (state) => {
      state.error = null;
    },

    clearFilters: (state) => {
      state.filterLocation = null;
      state.filterExperienceLevel = null;
      state.filterRemote = null;
      state.searchQuery = '';
    },
  },

  extraReducers: (builder) => {
    // loadJobs
    builder
      .addCase(loadJobs.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadJobs.fulfilled, (state, action) => {
        state.isLoading = false;
        state.allJobs = action.payload;
        state.error = null;
      })
      .addCase(loadJobs.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // getMatchedJobs
    builder
      .addCase(getMatchedJobs.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getMatchedJobs.fulfilled, (state, action) => {
        state.isLoading = false;
        state.matchedJobs = action.payload;
        state.error = null;
      })
      .addCase(getMatchedJobs.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // searchJobs
    builder
      .addCase(searchJobs.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(searchJobs.fulfilled, (state, action) => {
        state.isLoading = false;
        state.allJobs = action.payload;
        state.error = null;
      })
      .addCase(searchJobs.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // getSkillGaps
    builder
      .addCase(getSkillGaps.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getSkillGaps.fulfilled, state => {
        state.isLoading = false;
        state.error = null;
      })
      .addCase(getSkillGaps.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  setJobs,
  setMatchedJobs,
  setCurrentJob,
  setSearchQuery,
  setFilterLocation,
  setFilterExperienceLevel,
  setFilterRemote,
  toggleSaveJob,
  clearError,
  clearFilters,
} = jobsSlice.actions;

export default jobsSlice.reducer;
