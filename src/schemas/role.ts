import { z } from "zod";

export const roleCreateSchema = z.object({
  name: z.string().min(1, "Role name is required").max(50),
  description: z.string().max(255).optional(),
});

export const roleUpdateSchema = z.object({
  name: z.string().min(1).max(50).optional(),
  description: z.string().max(255).optional(),
});
