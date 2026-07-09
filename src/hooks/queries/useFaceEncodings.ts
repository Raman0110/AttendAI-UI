import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getFaceEncodingsByUserApi,
  createFaceEncodingApi,
  updateFaceEncodingApi,
  deleteFaceEncodingApi,
  registerFaceFromImageApi,
} from "@/api/faceEncodings";

export const faceEncodingKeys = {
  all: ["face-encodings"] as const,
  byUser: (userId: string) => ["face-encodings", "user", userId] as const,
};

export function useFaceEncodingsByUser(userId: string) {
  return useQuery({
    queryKey: faceEncodingKeys.byUser(userId),
    queryFn: () => getFaceEncodingsByUserApi(userId),
    enabled: !!userId,
  });
}

export function useCreateFaceEncoding() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createFaceEncodingApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: faceEncodingKeys.all }),
  });
}

export function useUpdateFaceEncoding() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string } & Parameters<typeof updateFaceEncodingApi>[1]) =>
      updateFaceEncodingApi(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: faceEncodingKeys.all }),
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
    mutationFn: (payload: { user_id: string; image_base64: string }) =>
      registerFaceFromImageApi(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: faceEncodingKeys.all }),
  });
}
