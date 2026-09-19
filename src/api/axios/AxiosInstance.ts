import axios from "axios";
import type { AxiosInstance, InternalAxiosRequestConfig } from "axios";
import { API_BASE_URL } from "@/constants/env";
import { getAuthToken } from "@/auth/authToken";

const instance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: { "Content-Type": "application/json" },
});

instance.interceptors.request.use(
  (request: InternalAxiosRequestConfig) => {
    const token = getAuthToken();
    if (token) {
      request.headers.Authorization = `Bearer ${token}`;
    }
    return request;
  },
  (error) => Promise.reject(error)
);

instance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url: string = error.config?.url || "";
    // Defer redirect until user clicks anywhere - just flag session expired
    // Ignore auth endpoints themselves to avoid loop on login failure
    const isAuthUrl = url.includes("/auth/login") || url.includes("/auth/face-login");
    if (status === 401 && !isAuthUrl) {
      // Avoid circular import (authStore -> api/auth -> AxiosInstance) via dynamic import
      import("@/stores/authStore")
        .then(({ useAuthStore }) => {
          const state = useAuthStore.getState();
          if (!state.sessionExpired) {
            state.setSessionExpired(true);
          }
        })
        .catch(() => {
          // fallback: set flag in storage
          try {
            localStorage.setItem("attendai-session-expired", "1");
          } catch {}
        });
    }
    return Promise.reject(error);
  }
);

export const getAxiosInstance = (): AxiosInstance => instance;
