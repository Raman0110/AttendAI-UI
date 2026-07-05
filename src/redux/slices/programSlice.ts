import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import { getProgramsApi, getProgramByIdApi, createProgramApi, updateProgramApi, deleteProgramApi } from "@/api/programs";
import type { Program, ProgramCreateRequest, ProgramUpdateRequest } from "@/types/program";

interface ProgramState {
  programs: Program[];
  selectedProgram: Program | null;
  loading: boolean;
  error: string | null;
}

const initialState: ProgramState = {
  programs: [],
  selectedProgram: null,
  loading: false,
  error: null,
};

export const fetchProgramsThunk = createAsyncThunk("programs/fetchAll", async (_, { rejectWithValue }) => {
  const response = await getProgramsApi();
  if (!response.success) return rejectWithValue(response.message);
  return response.data;
});

export const fetchProgramByIdThunk = createAsyncThunk("programs/fetchById", async (id: string, { rejectWithValue }) => {
  const response = await getProgramByIdApi(id);
  if (!response.success) return rejectWithValue(response.message);
  return response.data;
});

export const createProgramThunk = createAsyncThunk("programs/create", async (payload: ProgramCreateRequest, { rejectWithValue }) => {
  const response = await createProgramApi(payload);
  if (!response.success) return rejectWithValue(response.message);
  return response.data;
});

export const updateProgramThunk = createAsyncThunk(
  "programs/update",
  async ({ id, payload }: { id: string; payload: ProgramUpdateRequest }, { rejectWithValue }) => {
    const response = await updateProgramApi(id, payload);
    if (!response.success) return rejectWithValue(response.message);
    return response.data;
  }
);

export const deleteProgramThunk = createAsyncThunk("programs/delete", async (id: string, { rejectWithValue }) => {
  const response = await deleteProgramApi(id);
  if (!response.success) return rejectWithValue(response.message);
  return id;
});

const programSlice = createSlice({
  name: "programs",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProgramsThunk.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchProgramsThunk.fulfilled, (state, action: PayloadAction<Program[]>) => {
        state.loading = false; state.programs = action.payload;
      })
      .addCase(fetchProgramsThunk.rejected, (state, action) => {
        state.loading = false; state.error = action.payload as string;
      })
      .addCase(fetchProgramByIdThunk.fulfilled, (state, action) => { state.selectedProgram = action.payload; })
      .addCase(createProgramThunk.fulfilled, (state, action) => { state.programs.push(action.payload); })
      .addCase(updateProgramThunk.fulfilled, (state, action: PayloadAction<Program>) => {
        state.programs = state.programs.map((p) => (p.id === action.payload.id ? action.payload : p));
      })
      .addCase(deleteProgramThunk.fulfilled, (state, action: PayloadAction<string>) => {
        state.programs = state.programs.filter((p) => p.id !== action.payload);
      });
  },
});

export default programSlice.reducer;
