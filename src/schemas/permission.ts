import { z } from "zod";

export const permissionSchema = z.object({
  name: z.string().min(1, "Permission name is required").max(100, "Permission name cannot be longer than 100 characters"),
  description: z.string().max(255, "Description cannot be longer than 255 characters").optional(),
});
