import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/stores/authStore";
import {
  getFaceEncodingsByUserApi,
  deleteFaceEncodingApi,
  registerFaceFromImageApi,
  getFaceGuidanceApi,
} from "@/api/faceEncodings";

export const faceEncodingKeys = {
  all: ["face-encodings"] as const,
  byUser: (userId: string) => ["face-encodings", "user", userId] as const,
};

export function useFaceEncodingsByUser(userId: string) {
  const isAuth = useAuthStore((s) => s.isAuthenticated && !s.sessionExpired);
  return useQuery({
    queryKey: faceEncodingKeys.byUser(userId),
    queryFn: () => getFaceEncodingsByUserApi(userId),
    enabled: (!!userId) && isAuth,
  });
}

export function useDeleteFaceEncoding() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteFaceEncodingApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: faceEncodingKeys.all }),
  });
}

export function useRegisterFaceFromImage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { user_id: string; image_base64: string; pose_label?: string }) =>
      registerFaceFromImageApi(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: faceEncodingKeys.all }),
  });
}

export function useFaceGuidance() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { image_base64: string; expected_pose?: string }) => getFaceGuidanceApi(payload),
    onSuccess: () => {},
  });
}