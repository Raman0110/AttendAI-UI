import { create } from "zustand";
import { persist } from "zustand/middleware";
import { jwtDecode } from "jwt-decode";
import { loginApi, faceLoginApi, getProfileApi } from "@/api/auth";
import { setAuthToken, clearAuthToken, getAuthToken } from "@/auth/authToken";
import type { UserProfile, LoginRequest } from "@/types/auth";
import { getErrorMessage } from "@/utils/helpers";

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
  sessionExpired: boolean;
  loading: boolean;
  error: string | null;
  login: (payload: LoginRequest) => Promise<void>;
  faceLogin: (imageBase64: string) => Promise<void>;
  fetchProfile: () => Promise<void>;
  logout: () => void;
  setSessionExpired: (v: boolean) => void;
  clearError: () => void;
}

const isTokenExpired = (token: string | null): boolean => {
  if (!token) return true;
  try {
    const { exp } = jwtDecode<JwtPayload>(token);
    return exp * 1000 < Date.now();
  } catch {
    return true;
  }
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: getAuthToken(),
      isAuthenticated: !!getAuthToken() && !isTokenExpired(getAuthToken()),
      sessionExpired: false,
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
            sessionExpired: false,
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
          await get().fetchProfile();
        } catch (error: unknown) {
          const msg = getErrorMessage(error);
          set({
            loading: false,
            error: msg,
          });
          throw new Error(msg);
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
            sessionExpired: false,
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
          await get().fetchProfile();
        } catch (error: unknown) {
          set({
            loading: false,
            error: getErrorMessage(error),
          });
          throw error;
        }
      },

      fetchProfile: async () => {
        set({ loading: true });
        try {
          const response = await getProfileApi();
          set({ user: response.data, loading: false, sessionExpired: false });
        } catch (error: unknown) {
          const err = error as { response?: { data?: { message?: string } }; status?: number };
          const status = (error as { response?: { status?: number } })?.response?.status;
          if (status === 401) {
            set({ sessionExpired: true, loading: false });
            return;
          }
          set({
            loading: false,
            error: err.response?.data?.message || "Failed to fetch profile",
          });
        }
      },

      logout: () => {
        clearAuthToken();
        set({ user: null, token: null, isAuthenticated: false, sessionExpired: false, error: null });
      },

      setSessionExpired: (v: boolean) => set({ sessionExpired: v }),

      clearError: () => set({ error: null }),
    }),
    {
      name: "attendai-auth",
      partialize: (state) => ({
        user: state.user,
        token: state.token,
      }),
    }
  )
);
