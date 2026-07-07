import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import { getFaceEncodingsByUserApi, createFaceEncodingApi, deleteFaceEncodingApi, registerFaceFromImageApi } from "@/api/faceEncodings";
import type { FaceEncoding, FaceEncodingCreateRequest, FaceEncodingCreateFromImageRequest } from "@/types/faceEncoding";

interface FaceEncodingState {
  encodings: FaceEncoding[];
  loading: boolean;
  error: string | null;
}

const initialState: FaceEncodingState = {
  encodings: [],
  loading: false,
  error: null,
};

export const fetchFaceEncodingsThunk = createAsyncThunk(
  "faceEncodings/fetchByUser",
  async (userId: string, { rejectWithValue }) => {
    const response = await getFaceEncodingsByUserApi(userId);
    if (!response.success) return rejectWithValue(response.message);
    return response.data;
  }
);

export const createFaceEncodingThunk = createAsyncThunk(
  "faceEncodings/create",
  async (payload: FaceEncodingCreateRequest, { rejectWithValue }) => {
    const response = await createFaceEncodingApi(payload);
    if (!response.success) return rejectWithValue(response.message);
    return response.data;
  }
);

export const deleteFaceEncodingThunk = createAsyncThunk(
  "faceEncodings/delete",
  async (id: string, { rejectWithValue }) => {
    const response = await deleteFaceEncodingApi(id);
    if (!response.success) return rejectWithValue(response.message);
    return id;
  }
);

export const registerFaceFromImageThunk = createAsyncThunk(
  "faceEncodings/registerFromImage",
  async (payload: FaceEncodingCreateFromImageRequest, { rejectWithValue }) => {
    const response = await registerFaceFromImageApi(payload);
    if (!response.success) return rejectWithValue(response.message);
    return response.data;
  }
);

const faceEncodingSlice = createSlice({
  name: "faceEncodings",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchFaceEncodingsThunk.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchFaceEncodingsThunk.fulfilled, (state, action: PayloadAction<FaceEncoding[]>) => {
        state.loading = false; state.encodings = action.payload;
      })
      .addCase(fetchFaceEncodingsThunk.rejected, (state, action) => {
        state.loading = false; state.error = action.payload as string;
      })
      .addCase(createFaceEncodingThunk.fulfilled, (state, action) => {
        state.encodings.push(action.payload);
      })
      .addCase(registerFaceFromImageThunk.fulfilled, (state, action) => {
        state.encodings.push(action.payload);
      })
      .addCase(deleteFaceEncodingThunk.fulfilled, (state, action: PayloadAction<string>) => {
        state.encodings = state.encodings.filter((e) => e.id !== action.payload);
      });
  },
});

export default faceEncodingSlice.reducer;
