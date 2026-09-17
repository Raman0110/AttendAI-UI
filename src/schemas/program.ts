import { z } from "zod";

export const programSchema = z.object({
  code: z.string().min(2).max(20).regex(/^[A-Z0-9]+$/, "Only uppercase letters and numbers"),
  name: z.string().min(2).max(100).regex(/^[A-Za-z ]+$/, "Only letters and spaces"),
  description: z.string().max(255).optional(),
  is_active: z.boolean().optional(),
});
