import { z } from "zod";

export const moduleSchema = z.object({
  name: z.string().min(1, "Module name is required").max(100),
  description: z.string().max(255).optional(),
});
