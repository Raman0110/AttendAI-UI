import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import { getTeacherAssignmentsApi, bulkAssignTeacherApi, unassignTeacherApi } from "@/api/teacherAssignments";
import type { TeacherAssignment } from "@/types/teacherAssignment";

interface TeacherAssignmentState {
  assignments: TeacherAssignment[];
  loading: boolean;
  error: string | null;
}

const initialState: TeacherAssignmentState = {
  assignments: [],
  loading: false,
  error: null,
};

export const fetchTeacherAssignmentsThunk = createAsyncThunk(
  "teacherAssignments/fetch",
  async (userId: string, { rejectWithValue }) => {
    try {
      const response = await getTeacherAssignmentsApi(userId);
      return response.data;
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(err.response?.data?.message || "Failed to fetch assignments");
    }
  }
);

export const bulkAssignTeacherThunk = createAsyncThunk(
  "teacherAssignments/bulkAssign",
  async ({ userId, assignments }: { userId: string; assignments: { program_id: string; semester_id: string }[] }, { rejectWithValue }) => {
    try {
      const response = await bulkAssignTeacherApi(userId, assignments);
      return response.data;
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(err.response?.data?.message || "Failed to assign teacher");
    }
  }
);

export const unassignTeacherThunk = createAsyncThunk(
  "teacherAssignments/unassign",
  async ({ userId, assignmentId }: { userId: string; assignmentId: string }, { rejectWithValue }) => {
    try {
      await unassignTeacherApi(userId, assignmentId);
      return assignmentId;
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(err.response?.data?.message || "Failed to unassign teacher");
    }
  }
);

const teacherAssignmentSlice = createSlice({
  name: "teacherAssignments",
  initialState,
  reducers: {
    clearAssignments: (state) => { state.assignments = []; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTeacherAssignmentsThunk.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchTeacherAssignmentsThunk.fulfilled, (state, action: PayloadAction<TeacherAssignment[]>) => {
        state.loading = false; state.assignments = action.payload;
      })
      .addCase(fetchTeacherAssignmentsThunk.rejected, (state, action) => {
        state.loading = false; state.error = action.payload as string;
      })
      .addCase(bulkAssignTeacherThunk.fulfilled, (state, action: PayloadAction<TeacherAssignment[]>) => {
        state.assignments = [...state.assignments, ...action.payload];
      })
      .addCase(unassignTeacherThunk.fulfilled, (state, action: PayloadAction<string>) => {
        state.assignments = state.assignments.filter((a) => a.id !== action.payload);
      });
  },
});

export const { clearAssignments } = teacherAssignmentSlice.actions;
export default teacherAssignmentSlice.reducer;
