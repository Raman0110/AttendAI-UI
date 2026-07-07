import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import { getAttendanceByUserApi, getAttendanceByDateApi, markAttendanceApi, scanFaceAttendanceApi, scanBatchAttendanceApi, scanBatchImagesApi } from "@/api/attendance";
import type { AttendanceRecord, AttendanceCreateRequest } from "@/types/attendance";

interface AttendanceState {
  records: AttendanceRecord[];
  loading: boolean;
  error: string | null;
}

const initialState: AttendanceState = {
  records: [],
  loading: false,
  error: null,
};

export const fetchAttendanceByUserThunk = createAsyncThunk(
  "attendance/fetchByUser",
  async (userId: string, { rejectWithValue }) => {
    const response = await getAttendanceByUserApi(userId);
    if (!response.success) return rejectWithValue(response.message);
    return response.data;
  }
);

export const fetchAttendanceByDateThunk = createAsyncThunk(
  "attendance/fetchByDate",
  async ({ date, program_id, semester_id }: { date: string; program_id?: string; semester_id?: string }, { rejectWithValue }) => {
    const response = await getAttendanceByDateApi(date, program_id, semester_id);
    if (!response.success) return rejectWithValue(response.message);
    return response.data;
  }
);

export const markAttendanceThunk = createAsyncThunk(
  "attendance/mark",
  async (payload: AttendanceCreateRequest, { rejectWithValue }) => {
    const response = await markAttendanceApi(payload);
    if (!response.success) return rejectWithValue(response.message);
    return response.data;
  }
);

export const scanAttendanceThunk = createAsyncThunk(
  "attendance/scan",
  async (encoding: number[], { rejectWithValue }) => {
    const response = await scanFaceAttendanceApi(encoding);
    if (!response.success) return rejectWithValue(response.message);
    return response.data;
  }
);

export const scanBatchThunk = createAsyncThunk(
  "attendance/scanBatch",
  async (encodings: number[][], { rejectWithValue }) => {
    const response = await scanBatchAttendanceApi(encodings);
    if (!response.success) return rejectWithValue(response.message);
    return response.data;
  }
);

export const scanBatchImagesThunk = createAsyncThunk(
  "attendance/scanBatchImages",
  async (images: string[], { rejectWithValue }) => {
    const response = await scanBatchImagesApi({ images });
    if (!response.success) return rejectWithValue(response.message);
    return response.data;
  }
);

const attendanceSlice = createSlice({
  name: "attendance",
  initialState,
  reducers: {
    clearAttendance: (state) => {
      state.records = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAttendanceByUserThunk.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchAttendanceByUserThunk.fulfilled, (state, action: PayloadAction<AttendanceRecord[]>) => {
        state.loading = false; state.records = action.payload;
      })
      .addCase(fetchAttendanceByUserThunk.rejected, (state, action) => {
        state.loading = false; state.error = action.payload as string;
      })
      .addCase(fetchAttendanceByDateThunk.fulfilled, (state, action) => {
        state.records = action.payload;
      })
      .addCase(markAttendanceThunk.fulfilled, (state, action) => {
        state.records.unshift(action.payload);
      })
      .addCase(scanAttendanceThunk.fulfilled, (state, action) => {
        const exists = state.records.some((r) => r.id === action.payload.id);
        if (!exists) state.records.unshift(action.payload);
      });
  },
});

export const { clearAttendance } = attendanceSlice.actions;
export default attendanceSlice.reducer;
