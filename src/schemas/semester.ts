import { z } from "zod";

export const semesterSchema = z.object({
  code: z.string().min(1, "Semester code is required").min(2, "Semester code must be at least 2 characters").max(20, "Semester code cannot be longer than 20 characters").regex(/^[A-Z0-9]+$/, "Only uppercase letters and numbers"),
  name: z.string().min(1, "Semester name is required").min(2, "Semester name must be at least 2 characters").max(100, "Semester name cannot be longer than 100 characters").regex(/^[A-Za-z0-9 ]+$/, "Only letters, numbers and spaces"),
  description: z.string().max(255, "Description cannot be longer than 255 characters").optional(),
  is_active: z.boolean().optional(),
});