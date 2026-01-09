import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { Course } from '../../types';
import courseService from '../../services/courseService';

interface CoursesState {
  allCourses: Course[];
  enrolledCourses: Course[];
  recommendedCourses: Course[];
  completedCourses: Course[];
  currentCourse: Course | null;
  learningPath: Course[];
  isLoading: boolean;
  error: string | null;
  lastUpdated: number | null;
  filterCategory: string | null;
  filterLevel: string | null;
  searchQuery: string;
}

const initialState: CoursesState = {
  allCourses: [],
  enrolledCourses: [],
  recommendedCourses: [],
  completedCourses: [],
  currentCourse: null,
  learningPath: [],
  isLoading: false,
  error: null,
  lastUpdated: null,
  filterCategory: null,
  filterLevel: null,
  searchQuery: '',
};

/**
 * Load all courses from the service
 */
export const loadCourses = createAsyncThunk(
  'courses/loadCourses',
  async (_, { rejectWithValue }) => {
    try {
      // Simulate network delay for UX
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const courses = courseService.getAllCourses();
      console.log(`✅ Loaded ${courses.length} FREE courses`);
      
      return courses;
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : 'Failed to load courses'
      );
    }
  }
);

/**
 * Get course recommendations based on user skills and target role
 */
export const getRecommendations = createAsyncThunk(
  'courses/getRecommendations',
  async (
    {
      userSkills,
      targetJobSkills,
      userLevel,
    }: {
      userSkills: string[];
      targetJobSkills: string[];
      userLevel?: string;
    },
    { rejectWithValue }
  ) => {
    try {
      await new Promise(resolve => setTimeout(resolve, 200));
      
      const recommendations = courseService.getRecommendedCourses(
        userSkills,
        targetJobSkills,
        userLevel
      );
      
      console.log(`✅ Generated ${recommendations.length} course recommendations`);
      return recommendations;
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : 'Failed to get recommendations'
      );
    }
  }
);

/**
 * Create a learning path for a target role
 */
export const createLearningPath = createAsyncThunk(
  'courses/createLearningPath',
  async (
    { userSkills, targetRole }: { userSkills: string[]; targetRole: string },
    { rejectWithValue }
  ) => {
    try {
      await new Promise(resolve => setTimeout(resolve, 200));
      
      const learningPath = courseService.createLearningPath(userSkills, targetRole);
      
      console.log(`✅ Created learning path with ${learningPath.length} courses`);
      return learningPath;
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : 'Failed to create learning path'
      );
    }
  }
);

/**
 * Search courses
 */
export const searchCourses = createAsyncThunk(
  'courses/searchCourses',
  async (query: string, { rejectWithValue }) => {
    try {
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const results = courseService.searchCourses(query);
      console.log(`✅ Found ${results.length} courses for query: "${query}"`);
      
      return results;
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : 'Failed to search courses'
      );
    }
  }
);

const coursesSlice = createSlice({
  name: 'courses',
  initialState,
  reducers: {
    setCourses: (state, action: PayloadAction<Course[]>) => {
      state.allCourses = action.payload;
      state.lastUpdated = Date.now();
    },

    setRecommendedCourses: (state, action: PayloadAction<Course[]>) => {
      state.recommendedCourses = action.payload;
    },

    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },

    setFilterCategory: (state, action: PayloadAction<string | null>) => {
      state.filterCategory = action.payload;
    },

    setFilterLevel: (state, action: PayloadAction<string | null>) => {
      state.filterLevel = action.payload;
    },

    enrollCourse: (state, action: PayloadAction<Course>) => {
      const courseExists = state.enrolledCourses.find(
        c => c.id === action.payload.id
      );
      if (!courseExists) {
        state.enrolledCourses.push({ ...action.payload, progress: 0 });
        console.log(`✅ Enrolled in: ${action.payload.title}`);
      }
    },

    unenrollCourse: (state, action: PayloadAction<string>) => {
      state.enrolledCourses = state.enrolledCourses.filter(
        c => c.id !== action.payload
      );
      console.log(`✅ Unenrolled from course ID: ${action.payload}`);
    },

    updateCourseProgress: (
      state,
      action: PayloadAction<{ courseId: string; progress: number }>
    ) => {
      const course = state.enrolledCourses.find(
        c => c.id === action.payload.courseId
      );
      if (course) {
        course.progress = action.payload.progress;
        
        // If completed, move to completed courses
        if (action.payload.progress === 100) {
          const alreadyCompleted = state.completedCourses.find(
            c => c.id === course.id
          );
          if (!alreadyCompleted) {
            state.completedCourses.push(course);
            console.log(`🎉 Completed course: ${course.title}`);
          }
        }
      }
    },

    setCurrentCourse: (state, action: PayloadAction<Course | null>) => {
      state.currentCourse = action.payload;
    },

    clearError: (state) => {
      state.error = null;
    },

    clearFilters: (state) => {
      state.filterCategory = null;
      state.filterLevel = null;
      state.searchQuery = '';
    },
  },

  extraReducers: (builder) => {
    // loadCourses
    builder
      .addCase(loadCourses.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadCourses.fulfilled, (state, action) => {
        state.isLoading = false;
        state.allCourses = action.payload;
        state.lastUpdated = Date.now();
        state.error = null;
      })
      .addCase(loadCourses.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // getRecommendations
    builder
      .addCase(getRecommendations.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getRecommendations.fulfilled, (state, action) => {
        state.isLoading = false;
        state.recommendedCourses = action.payload;
        state.error = null;
      })
      .addCase(getRecommendations.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // createLearningPath
    builder
      .addCase(createLearningPath.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createLearningPath.fulfilled, (state, action) => {
        state.isLoading = false;
        state.learningPath = action.payload;
        state.error = null;
      })
      .addCase(createLearningPath.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // searchCourses
    builder
      .addCase(searchCourses.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(searchCourses.fulfilled, (state, action) => {
        state.isLoading = false;
        state.allCourses = action.payload;
        state.error = null;
      })
      .addCase(searchCourses.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  setCourses,
  setRecommendedCourses,
  setSearchQuery,
  setFilterCategory,
  setFilterLevel,
  enrollCourse,
  unenrollCourse,
  updateCourseProgress,
  setCurrentCourse,
  clearError,
  clearFilters,
} = coursesSlice.actions;

export default coursesSlice.reducer;
