import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import { getSemestersApi, getSemesterByIdApi, createSemesterApi, updateSemesterApi, deleteSemesterApi } from "@/api/semesters";
import type { Semester, SemesterCreateRequest, SemesterUpdateRequest } from "@/types/semester";

interface SemesterState {
  semesters: Semester[];
  selectedSemester: Semester | null;
  loading: boolean;
  error: string | null;
}

const initialState: SemesterState = {
  semesters: [],
  selectedSemester: null,
  loading: false,
  error: null,
};

export const fetchSemestersThunk = createAsyncThunk("semesters/fetchAll", async (_, { rejectWithValue }) => {
  const response = await getSemestersApi();
  if (!response.success) return rejectWithValue(response.message);
  return response.data;
});

export const fetchSemesterByIdThunk = createAsyncThunk("semesters/fetchById", async (id: string, { rejectWithValue }) => {
  const response = await getSemesterByIdApi(id);
  if (!response.success) return rejectWithValue(response.message);
  return response.data;
});

export const createSemesterThunk = createAsyncThunk("semesters/create", async (payload: SemesterCreateRequest, { rejectWithValue }) => {
  const response = await createSemesterApi(payload);
  if (!response.success) return rejectWithValue(response.message);
  return response.data;
});

export const updateSemesterThunk = createAsyncThunk(
  "semesters/update",
  async ({ id, payload }: { id: string; payload: SemesterUpdateRequest }, { rejectWithValue }) => {
    const response = await updateSemesterApi(id, payload);
    if (!response.success) return rejectWithValue(response.message);
    return response.data;
  }
);

export const deleteSemesterThunk = createAsyncThunk("semesters/delete", async (id: string, { rejectWithValue }) => {
  const response = await deleteSemesterApi(id);
  if (!response.success) return rejectWithValue(response.message);
  return id;
});

const semesterSlice = createSlice({
  name: "semesters",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSemestersThunk.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchSemestersThunk.fulfilled, (state, action: PayloadAction<Semester[]>) => {
        state.loading = false; state.semesters = action.payload;
      })
      .addCase(fetchSemestersThunk.rejected, (state, action) => {
        state.loading = false; state.error = action.payload as string;
      })
      .addCase(fetchSemesterByIdThunk.fulfilled, (state, action) => { state.selectedSemester = action.payload; })
      .addCase(createSemesterThunk.fulfilled, (state, action) => { state.semesters.push(action.payload); })
      .addCase(updateSemesterThunk.fulfilled, (state, action: PayloadAction<Semester>) => {
        state.semesters = state.semesters.map((s) => (s.id === action.payload.id ? action.payload : s));
      })
      .addCase(deleteSemesterThunk.fulfilled, (state, action: PayloadAction<string>) => {
        state.semesters = state.semesters.filter((s) => s.id !== action.payload);
      });
  },
});

export default semesterSlice.reducer;
