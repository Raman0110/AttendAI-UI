import { z } from "zod";

export const roleUpdateSchema = z.object({
  name: z.string().min(1, "Role name is required").min(2, "Role name must be at least 2 characters").max(50, "Role name cannot be longer than 50 characters").regex(/^[A-Za-z ]+$/, "Only letters and spaces").optional().or(z.literal("")),
  description: z.string().max(255, "Description cannot be longer than 255 characters").optional(),
});
