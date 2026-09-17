import { z } from "zod";

export const userUpdateSchema = z.object({
  username: z.string().min(3).max(50).regex(/^[A-Za-z0-9_.-]+$/, "Only letters, numbers, _ . -").optional(),
  email: z.string().email().optional(),
  full_name: z.string().min(2).max(100).regex(/^[A-Za-z ]+$/, "Only letters and spaces").optional().or(z.literal("")),
  role: z.string().optional(),
  program_id: z.string().optional(),
  semester_id: z.string().optional(),
  phone_number: z.string().max(50).regex(/^\+?[0-9 ]*$/, "Only numbers and +").optional().or(z.literal("")),
  parent_number: z.string().max(50).regex(/^\+?[0-9 ]*$/, "Only numbers and +").optional().or(z.literal("")),
  parent_email: z.string().email().optional().or(z.literal("")),
});
