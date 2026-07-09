export const getErrorMessage = (error: unknown): string => {
  if (typeof error === "string") return error;
  if (error && typeof error === "object") {
    const obj = error as Record<string, unknown>;
    // Axios error shape: error.response.data.message
    const response = obj.response as Record<string, unknown> | undefined;
    if (response?.data && typeof response.data === "object") {
      const d = response.data as Record<string, unknown>;
      if (d.message && typeof d.message === "string") return d.message;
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
