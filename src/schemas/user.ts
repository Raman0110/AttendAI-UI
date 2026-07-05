import { z } from "zod";

export const userUpdateSchema = z.object({
  username: z.string().min(3).max(50).optional(),
  email: z.string().email().optional(),
  full_name: z.string().optional(),
  role: z.string().optional(),
  program_id: z.string().optional(),
  semester_id: z.string().optional(),
});
