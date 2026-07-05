import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import { getModulesApi, createModuleApi, updateModuleApi, deleteModuleApi } from "@/api/modules";
import type { AuthModule, ModuleCreateRequest, ModuleUpdateRequest } from "@/types/module";

interface ModuleState {
  modules: AuthModule[];
  loading: boolean;
  error: string | null;
}

const initialState: ModuleState = { modules: [], loading: false, error: null };

export const fetchModulesThunk = createAsyncThunk("modules/fetchAll", async (_, { rejectWithValue }) => {
  const response = await getModulesApi();
  if (!response.success) return rejectWithValue(response.message);
  return response.data;
});

export const createModuleThunk = createAsyncThunk("modules/create", async (payload: ModuleCreateRequest, { rejectWithValue }) => {
  const response = await createModuleApi(payload);
  if (!response.success) return rejectWithValue(response.message);
  return response.data;
});

export const updateModuleThunk = createAsyncThunk(
  "modules/update",
  async ({ id, payload }: { id: string; payload: ModuleUpdateRequest }, { rejectWithValue }) => {
    const response = await updateModuleApi(id, payload);
    if (!response.success) return rejectWithValue(response.message);
    return response.data;
  }
);

export const deleteModuleThunk = createAsyncThunk("modules/delete", async (id: string, { rejectWithValue }) => {
  const response = await deleteModuleApi(id);
  if (!response.success) return rejectWithValue(response.message);
  return id;
});

const moduleSlice = createSlice({
  name: "modules",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchModulesThunk.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchModulesThunk.fulfilled, (state, action: PayloadAction<AuthModule[]>) => {
        state.loading = false; state.modules = action.payload;
      })
      .addCase(fetchModulesThunk.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })
      .addCase(createModuleThunk.fulfilled, (state, action) => { state.modules.push(action.payload); })
      .addCase(updateModuleThunk.fulfilled, (state, action: PayloadAction<AuthModule>) => {
        state.modules = state.modules.map((m) => (m.id === action.payload.id ? action.payload : m));
      })
      .addCase(deleteModuleThunk.fulfilled, (state, action: PayloadAction<string>) => {
        state.modules = state.modules.filter((m) => m.id !== action.payload);
      });
  },
});

export default moduleSlice.reducer;
