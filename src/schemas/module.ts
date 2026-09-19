import { z } from "zod";

export const moduleSchema = z.object({
  name: z.string().min(1, "Module name is required").max(100, "Module name cannot be longer than 100 characters"),
  description: z.string().max(255, "Description cannot be longer than 255 characters").optional(),
});
