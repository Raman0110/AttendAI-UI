type ErrorDetail = { msg?: string; loc?: unknown } | string;

const readDetail = (detail: unknown): string | null => {
  if (Array.isArray(detail)) {
    const parts = (detail as ErrorDetail[]).map((item) => {
      if (typeof item === "string") return item;
      const field = Array.isArray(item?.loc) ? item.loc.slice(1).join(".") : "";
      const msg = item?.msg || "";
      return field && msg && !msg.includes("(type=") ? `${msg} (${field})` : msg.replace(/ \(type=[^)]*\)/, "");
    });
    return parts.filter(Boolean).join("; ") || null;
  }
  if (typeof detail === "string") return detail;
  return null;
};

export const getErrorMessage = (error: unknown): string => {
  if (typeof error === "string") return error;
  if (error && typeof error === "object") {
    const obj = error as Record<string, unknown>;
    // Axios timeout / network errors have no response
    const code = obj.code as string | undefined;
    const msgLower = String(obj.message || "").toLowerCase();
    if (code === "ECONNABORTED" || msgLower.includes("timeout") || msgLower.includes("exceeded") || msgLower.includes("network error")) {
      if (msgLower.includes("timeout") || code === "ECONNABORTED") {
        return "Request timed out — email service slow. In-app notice was still queued (check Bell). Try fewer students or check Email Settings.";
      }
      if (msgLower.includes("network")) {
        return "Network error — please check your connection and try again.";
      }
    }
    // Axios error shape: error.response.data.message
    const response = obj.response as Record<string, unknown> | undefined;
    if (response?.data && typeof response.data === "object") {
      const d = response.data as Record<string, unknown>;
      if (d.message && typeof d.message === "string") return d.message;
      const detailMsg = readDetail(d.detail);
      if (detailMsg) return detailMsg;
    }
    // FastAPI validation error wrapped by TanStack Query: error.error.response.data.detail
    const inner = (typeof obj.error === "object" && obj.error ? obj.error : null) as Record<string, unknown> | null;
    if (inner) {
      const r = inner.response as Record<string, unknown> | undefined;
      const d = (r?.data as Record<string, unknown>) ?? null;
      if (d) {
        if (d.message && typeof d.message === "string") return d.message;
        const detailMsg = readDetail(d.detail);
        if (detailMsg) return detailMsg;
      }
    }
    // TanStack Query wrapper: error.message
    if (obj.message && typeof obj.message === "string") return obj.message;
    // Plain object with nested data.message
    if (obj.data && typeof obj.data === "object") {
      const d = obj.data as Record<string, unknown>;
      if (d.message && typeof d.message === "string") return d.message;
    }
  }
  return "An unexpected error occurred";
};

export const truncate = (str: string, len = 50): string =>
  str.length > len ? str.slice(0, len) + "..." : str;
