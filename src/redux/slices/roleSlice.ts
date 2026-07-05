import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import { getRolesApi, getRoleByIdApi, createRoleApi, updateRoleApi, deleteRoleApi } from "@/api/roles";
import type { Role, RoleCreateRequest, RoleUpdateRequest } from "@/types/role";

interface RoleState {
  roles: Role[];
  selectedRole: Role | null;
  loading: boolean;
  error: string | null;
}

const initialState: RoleState = {
  roles: [],
  selectedRole: null,
  loading: false,
  error: null,
};

export const fetchRolesThunk = createAsyncThunk("roles/fetchAll", async (_, { rejectWithValue }) => {
  try {
    const response = await getRolesApi();
    return response.data;
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return rejectWithValue(err.response?.data?.message || "Failed to fetch roles");
  }
});

export const fetchRoleByIdThunk = createAsyncThunk("roles/fetchById", async (id: string, { rejectWithValue }) => {
  try {
    const response = await getRoleByIdApi(id);
    return response.data;
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return rejectWithValue(err.response?.data?.message || "Failed to fetch role");
  }
});

export const createRoleThunk = createAsyncThunk("roles/create", async (payload: RoleCreateRequest, { rejectWithValue }) => {
  try {
    const response = await createRoleApi(payload);
    return response.data;
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return rejectWithValue(err.response?.data?.message || "Failed to create role");
  }
});

export const updateRoleThunk = createAsyncThunk(
  "roles/update",
  async ({ id, payload }: { id: string; payload: RoleUpdateRequest }, { rejectWithValue }) => {
    try {
      const response = await updateRoleApi(id, payload);
      return response.data;
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(err.response?.data?.message || "Failed to update role");
    }
  }
);

export const deleteRoleThunk = createAsyncThunk("roles/delete", async (id: string, { rejectWithValue }) => {
  try {
    await deleteRoleApi(id);
    return id;
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return rejectWithValue(err.response?.data?.message || "Failed to delete role");
  }
});

const roleSlice = createSlice({
  name: "roles",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchRolesThunk.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchRolesThunk.fulfilled, (state, action: PayloadAction<Role[]>) => {
        state.loading = false; state.roles = action.payload;
      })
      .addCase(fetchRolesThunk.rejected, (state, action) => {
        state.loading = false; state.error = action.payload as string;
      })
      .addCase(fetchRoleByIdThunk.fulfilled, (state, action) => {
        state.selectedRole = action.payload;
      })
      .addCase(createRoleThunk.fulfilled, (state, action) => {
        state.roles.push(action.payload);
      })
      .addCase(updateRoleThunk.fulfilled, (state, action: PayloadAction<Role>) => {
        state.roles = state.roles.map((r) => (r.id === action.payload.id ? action.payload : r));
      })
      .addCase(deleteRoleThunk.fulfilled, (state, action: PayloadAction<string>) => {
        state.roles = state.roles.filter((r) => r.id !== action.payload);
      });
  },
});

export default roleSlice.reducer;
