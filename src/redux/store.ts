import { configureStore, combineReducers } from "@reduxjs/toolkit";
import {
  FLUSH, PAUSE, PERSIST, persistReducer, persistStore, PURGE, REGISTER, REHYDRATE,
} from "redux-persist";
import storage from "redux-persist/lib/storage";

import authReducer from "./slices/authSlice";
import userReducer from "./slices/userSlice";
import roleReducer from "./slices/roleSlice";
import attendanceReducer from "./slices/attendanceSlice";
import faceEncodingReducer from "./slices/faceEncodingSlice";
import programReducer from "./slices/programSlice";
import semesterReducer from "./slices/semesterSlice";
import moduleReducer from "./slices/moduleSlice";
import permissionReducer from "./slices/permissionSlice";
import dashboardReducer from "./slices/dashboardSlice";
import teacherAssignmentReducer from "./slices/teacherAssignmentSlice";

const persistConfig = {
  key: "attendai",
  storage,
  whitelist: ["auth"],
};

const rootReducer = combineReducers({
  auth: authReducer,
  users: userReducer,
  roles: roleReducer,
  attendance: attendanceReducer,
  faceEncodings: faceEncodingReducer,
  programs: programReducer,
  semesters: semesterReducer,
  modules: moduleReducer,
  permissions: permissionReducer,
  dashboard: dashboardReducer,
  teacherAssignments: teacherAssignmentReducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;
