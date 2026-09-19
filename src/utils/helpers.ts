type ErrorDetail = { msg?: string; loc?: unknown } | string;

const toFriendlyMessage = (msg: string, field?: string): string => {
  const lower = msg.toLowerCase();
  // Translate technical validation messages to user-friendly
  if (lower.includes("too small") || lower.includes("should have at least")) {
    const match = msg.match(/(\d+)\s*characters?/);
    const n = match ? match[1] : "2";
    const prettyField = field ? field.replace(/_/g, " ") : "This field";
    if (lower.includes("too small") && msg.includes(">=2")) {
      return `${prettyField} is required — please enter at least ${n} characters`;
    }
    return `${prettyField} must be at least ${n} characters`;
  }
  if (lower.includes("too big") || lower.includes("should have at most") || lower.includes("at most")) {
    const match = msg.match(/(\d+)\s*characters?/);
    const n = match ? match[1] : "50";
    const prettyField = field ? field.replace(/_/g, " ") : "This field";
    return `${prettyField} is too long — please keep it under ${n} characters`;
  }
  if (lower.includes("field required")) {
    const prettyField = field ? field.replace(/_/g, " ") : "This field";
    return `${prettyField} is required`;
  }
  if (lower.includes("value error")) {
    return msg.replace(/^Value error,\s*/i, "");
  }
  // Remove technical prefixes like "(type=value_error)"
  return msg.replace(/\s*\(type=[^)]*\)/g, "").trim();
};

const readDetail = (detail: unknown): string | null => {
  if (Array.isArray(detail)) {
    const parts = (detail as ErrorDetail[]).map((item) => {
      if (typeof item === "string") return toFriendlyMessage(item);
      const field = Array.isArray(item?.loc) ? item.loc.slice(1).join(".") : "";
      const rawMsg = item?.msg || "";
      const friendly = toFriendlyMessage(rawMsg, field);
      return field && friendly && !friendly.toLowerCase().includes(field.toLowerCase()) ? `${friendly}` : friendly;
    });
    return parts.filter(Boolean).join("; ") || null;
  }
  if (typeof detail === "string") return toFriendlyMessage(detail);
  return null;
};

export const getErrorMessage = (error: unknown): string => {
  if (typeof error === "string") return toFriendlyMessage(error);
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
      if (d.message && typeof d.message === "string") return toFriendlyMessage(d.message);
      const detailMsg = readDetail(d.detail);
      if (detailMsg) return detailMsg;
    }
    // FastAPI validation error wrapped by TanStack Query: error.error.response.data.detail
    const inner = (typeof obj.error === "object" && obj.error ? obj.error : null) as Record<string, unknown> | null;
    if (inner) {
      const r = inner.response as Record<string, unknown> | undefined;
      const d = (r?.data as Record<string, unknown>) ?? null;
      if (d) {
        if (d.message && typeof d.message === "string") return toFriendlyMessage(d.message);
        const detailMsg = readDetail(d.detail);
        if (detailMsg) return detailMsg;
      }
    }
    // TanStack Query wrapper: error.message
    if (obj.message && typeof obj.message === "string") return toFriendlyMessage(obj.message);
    // Plain object with nested data.message
    if (obj.data && typeof obj.data === "object") {
      const d = obj.data as Record<string, unknown>;
      if (d.message && typeof d.message === "string") return toFriendlyMessage(d.message);
    }
  }
  return "Something went wrong — please try again";
};
