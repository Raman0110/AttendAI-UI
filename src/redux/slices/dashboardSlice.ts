import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import { getDashboardSummaryApi, getTeacherDashboardSummaryApi, getStudentDashboardSummaryApi } from "@/api/dashboard";
import type { DashboardSummary, TeacherDashboardSummary, StudentDashboardSummary } from "@/types/dashboard";

interface DashboardState {
  summary: DashboardSummary | null;
  teacherSummary: TeacherDashboardSummary | null;
  studentSummary: StudentDashboardSummary | null;
  loading: boolean;
  error: string | null;
}

const initialState: DashboardState = {
  summary: null,
  teacherSummary: null,
  studentSummary: null,
  loading: false,
  error: null,
};

export const fetchDashboardThunk = createAsyncThunk(
  "dashboard/fetchSummary",
  async (_, { rejectWithValue }) => {
    try {
      const response = await getDashboardSummaryApi();
      return response.data;
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(err.response?.data?.message || "Failed to fetch dashboard");
    }
  }
);

export const fetchTeacherDashboardThunk = createAsyncThunk(
  "dashboard/fetchTeacherSummary",
  async (_, { rejectWithValue }) => {
    try {
      const response = await getTeacherDashboardSummaryApi();
      return response.data;
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(err.response?.data?.message || "Failed to fetch teacher dashboard");
    }
  }
);

export const fetchStudentDashboardThunk = createAsyncThunk(
  "dashboard/fetchStudentSummary",
  async (_, { rejectWithValue }) => {
    try {
      const response = await getStudentDashboardSummaryApi();
      return response.data;
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(err.response?.data?.message || "Failed to fetch student dashboard");
    }
  }
);

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardThunk.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchDashboardThunk.fulfilled, (state, action: PayloadAction<DashboardSummary>) => {
        state.loading = false; state.summary = action.payload;
      })
      .addCase(fetchDashboardThunk.rejected, (state, action) => {
        state.loading = false; state.error = action.payload as string;
      })
      .addCase(fetchTeacherDashboardThunk.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchTeacherDashboardThunk.fulfilled, (state, action: PayloadAction<TeacherDashboardSummary>) => {
        state.loading = false; state.teacherSummary = action.payload;
      })
      .addCase(fetchTeacherDashboardThunk.rejected, (state, action) => {
        state.loading = false; state.error = action.payload as string;
      })
      .addCase(fetchStudentDashboardThunk.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchStudentDashboardThunk.fulfilled, (state, action: PayloadAction<StudentDashboardSummary>) => {
        state.loading = false; state.studentSummary = action.payload;
      })
      .addCase(fetchStudentDashboardThunk.rejected, (state, action) => {
        state.loading = false; state.error = action.payload as string;
      });
  },
});

export default dashboardSlice.reducer;
