import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import { getPermissionsApi, createPermissionApi, updatePermissionApi, deletePermissionApi } from "@/api/permissions";
import type { Permission, PermissionCreateRequest, PermissionUpdateRequest } from "@/types/permission";

interface PermissionState {
  permissions: Permission[];
  loading: boolean;
  error: string | null;
}

const initialState: PermissionState = { permissions: [], loading: false, error: null };

export const fetchPermissionsThunk = createAsyncThunk("permissions/fetchAll", async (_, { rejectWithValue }) => {
  const response = await getPermissionsApi();
  if (!response.success) return rejectWithValue(response.message);
  return response.data;
});

export const createPermissionThunk = createAsyncThunk("permissions/create", async (payload: PermissionCreateRequest, { rejectWithValue }) => {
  const response = await createPermissionApi(payload);
  if (!response.success) return rejectWithValue(response.message);
  return response.data;
});

export const updatePermissionThunk = createAsyncThunk(
  "permissions/update",
  async ({ id, payload }: { id: string; payload: PermissionUpdateRequest }, { rejectWithValue }) => {
    const response = await updatePermissionApi(id, payload);
    if (!response.success) return rejectWithValue(response.message);
    return response.data;
  }
);

export const deletePermissionThunk = createAsyncThunk("permissions/delete", async (id: string, { rejectWithValue }) => {
  const response = await deletePermissionApi(id);
  if (!response.success) return rejectWithValue(response.message);
  return id;
});

const permissionSlice = createSlice({
  name: "permissions",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPermissionsThunk.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchPermissionsThunk.fulfilled, (state, action: PayloadAction<Permission[]>) => {
        state.loading = false; state.permissions = action.payload;
      })
      .addCase(fetchPermissionsThunk.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })
      .addCase(createPermissionThunk.fulfilled, (state, action) => { state.permissions.push(action.payload); })
      .addCase(updatePermissionThunk.fulfilled, (state, action: PayloadAction<Permission>) => {
        state.permissions = state.permissions.map((p) => (p.id === action.payload.id ? action.payload : p));
      })
      .addCase(deletePermissionThunk.fulfilled, (state, action: PayloadAction<string>) => {
        state.permissions = state.permissions.filter((p) => p.id !== action.payload);
      });
  },
});

export default permissionSlice.reducer;
