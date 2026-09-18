import { create } from "zustand";
import { persist } from "zustand/middleware";
import { jwtDecode } from "jwt-decode";
import { loginApi, faceLoginApi, getProfileApi } from "@/api/auth";
import { setAuthToken, clearAuthToken, getAuthToken } from "@/auth/authToken";
import type { UserProfile, LoginRequest } from "@/types/auth";

interface JwtPayload {
  sub: string;
  username: string;
  role: string;
  exp: number;
}

interface AuthState {
  user: UserProfile | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  login: (payload: LoginRequest) => Promise<void>;
  faceLogin: (imageBase64: string) => Promise<void>;
  fetchProfile: () => Promise<void>;
  logout: () => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: getAuthToken(),
      isAuthenticated: !!getAuthToken(),
      loading: false,
      error: null,

      login: async (payload: LoginRequest) => {
        set({ loading: true, error: null });
        try {
          const response = await loginApi(payload);
          const token = response.data.access_token;
          setAuthToken(token);
          const decoded = jwtDecode<JwtPayload>(token);
          set({
            token,
            isAuthenticated: true,
            loading: false,
            user: {
              id: decoded.sub,
              username: decoded.username,
              role: decoded.role,
              email: "",
              full_name: null,
              phone_number: null,
              parent_number: null,
              parent_email: null,
              is_active: true,
              is_superuser: false,
              created_at: "",
              updated_at: "",
              semester_id: null,
              program_id: null,
            },
          });
          get().fetchProfile();
        } catch (error: unknown) {
          const err = error as { response?: { data?: { message?: string } } };
          set({
            loading: false,
            error: err.response?.data?.message || "Login failed",
          });
        }
      },

      faceLogin: async (imageBase64: string) => {
        set({ loading: true, error: null });
        try {
          const response = await faceLoginApi({ image_base64: imageBase64 });
          const token = response.data.access_token;
          setAuthToken(token);
          const decoded = jwtDecode<JwtPayload>(token);
          set({
            token,
            isAuthenticated: true,
            loading: false,
            user: {
              id: decoded.sub,
              username: decoded.username,
              role: decoded.role,
              email: "",
              full_name: null,
              phone_number: null,
              parent_number: null,
              parent_email: null,
              is_active: true,
              is_superuser: false,
              created_at: "",
              updated_at: "",
              semester_id: null,
              program_id: null,
            },
          });
          get().fetchProfile();
        } catch (error: unknown) {
          const err = error as { response?: { data?: { message?: string } } };
          set({
            loading: false,
            error: err.response?.data?.message || "Face login failed",
          });
          throw error;
        }
      },

      fetchProfile: async () => {
        set({ loading: true });
        try {
          const response = await getProfileApi();
          set({ user: response.data, loading: false });
        } catch (error: unknown) {
          const err = error as { response?: { data?: { message?: string } } };
          set({
            loading: false,
            error: err.response?.data?.message || "Failed to fetch profile",
          });
        }
      },

      logout: () => {
        clearAuthToken();
        set({ user: null, token: null, isAuthenticated: false, error: null });
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: "attendai-auth",
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
