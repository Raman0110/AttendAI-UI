import { z } from "zod";

export const permissionSchema = z.object({
  name: z.string().min(1, "Permission name is required").max(100),
  description: z.string().max(255).optional(),
});
