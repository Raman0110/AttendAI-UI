import { z } from "zod";

export const programSchema = z.object({
  code: z.string().min(1, "Program code is required").min(2, "Program code must be at least 2 characters").max(20, "Program code cannot be longer than 20 characters").regex(/^[A-Z0-9]+$/, "Only uppercase letters and numbers"),
  name: z.string().min(1, "Program name is required").min(2, "Program name must be at least 2 characters").max(100, "Program name cannot be longer than 100 characters").regex(/^[A-Za-z ]+$/, "Only letters and spaces"),
  description: z.string().max(255, "Description cannot be longer than 255 characters").optional(),
  is_active: z.boolean().optional(),
});
