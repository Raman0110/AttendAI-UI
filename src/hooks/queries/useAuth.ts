import { useMutation } from "@tanstack/react-query";
import { changePasswordApi } from "@/api/auth";
import type { ChangePasswordRequest } from "@/types/auth";

export function useChangePassword() {
  return useMutation({
    mutationFn: (payload: ChangePasswordRequest) => changePasswordApi(payload),
  });
}