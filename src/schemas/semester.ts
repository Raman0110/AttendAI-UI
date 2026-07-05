import { z } from "zod";

export const semesterSchema = z.object({
  code: z.string().min(1, "Code is required").max(20),
  name: z.string().min(1, "Name is required").max(100),
  description: z.string().max(255).optional(),
  is_active: z.boolean().optional(),
  program_id: z.string().optional(),
});
