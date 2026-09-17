import { useMutation } from "@tanstack/react-query";
import { sendNoticeApi } from "@/api/notices";
import type { SendNoticeRequest } from "@/types/notice";

export function useSendNotice() {
  return useMutation({
    mutationFn: (payload: SendNoticeRequest) => sendNoticeApi(payload),
    retry: 0,
  });
}