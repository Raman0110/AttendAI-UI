import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import { getUsersApi, getUserByIdApi, updateUserApi, deleteUserApi } from "@/api/users";
import type { User, UserUpdateRequest } from "@/types/user";

interface UserState {
  users: User[];
  selectedUser: User | null;
  loading: boolean;
  error: string | null;
}

const initialState: UserState = {
  users: [],
  selectedUser: null,
  loading: false,
  error: null,
};

export const fetchUsersThunk = createAsyncThunk("users/fetchAll", async (_, { rejectWithValue }) => {
  try {
    const response = await getUsersApi();
    return response.data;
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return rejectWithValue(err.response?.data?.message || "Failed to fetch users");
  }
});

export const fetchUserByIdThunk = createAsyncThunk("users/fetchById", async (id: string, { rejectWithValue }) => {
  try {
    const response = await getUserByIdApi(id);
    return response.data;
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return rejectWithValue(err.response?.data?.message || "Failed to fetch user");
  }
});

export const updateUserThunk = createAsyncThunk(
  "users/update",
  async ({ id, payload }: { id: string; payload: UserUpdateRequest }, { rejectWithValue }) => {
    try {
      const response = await updateUserApi(id, payload);
      return response.data;
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(err.response?.data?.message || "Failed to update user");
    }
  }
);

export const deleteUserThunk = createAsyncThunk("users/delete", async (id: string, { rejectWithValue }) => {
  try {
    await deleteUserApi(id);
    return id;
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return rejectWithValue(err.response?.data?.message || "Failed to delete user");
  }
});

const userSlice = createSlice({
  name: "users",
  initialState,
  reducers: {
    clearSelectedUser: (state) => {
      state.selectedUser = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsersThunk.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchUsersThunk.fulfilled, (state, action: PayloadAction<User[]>) => {
        state.loading = false;
        state.users = action.payload;
      })
      .addCase(fetchUsersThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchUserByIdThunk.pending, (state) => { state.loading = true; })
      .addCase(fetchUserByIdThunk.fulfilled, (state, action: PayloadAction<User>) => {
        state.loading = false;
        state.selectedUser = action.payload;
      })
      .addCase(fetchUserByIdThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(updateUserThunk.fulfilled, (state, action: PayloadAction<User>) => {
        state.users = state.users.map((u) => (u.id === action.payload.id ? action.payload : u));
        state.selectedUser = action.payload;
      })
      .addCase(deleteUserThunk.fulfilled, (state, action: PayloadAction<string>) => {
        state.users = state.users.filter((u) => u.id !== action.payload);
      });
  },
});

export const { clearSelectedUser } = userSlice.actions;
export default userSlice.reducer;
