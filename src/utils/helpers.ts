export const getErrorMessage = (error: unknown): string => {
  if (typeof error === "string") return error;
  if (error && typeof error === "object") {
    const obj = error as Record<string, unknown>;
    if (obj.message && typeof obj.message === "string") return obj.message;
    if (obj.data && typeof obj.data === "object") {
      const d = obj.data as Record<string, unknown>;
      if (d.message && typeof d.message === "string") return d.message;
    }
  }
  return "An unexpected error occurred";
};

export const truncate = (str: string, len = 50): string =>
  str.length > len ? str.slice(0, len) + "..." : str;
