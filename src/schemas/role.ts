import { z } from "zod";

export const roleCreateSchema = z.object({
  name: z.string().min(2).max(50).regex(/^[A-Za-z ]+$/, "Only letters and spaces"),
  description: z.string().max(255).optional(),
});

export const roleUpdateSchema = z.object({
  name: z.string().min(2).max(50).regex(/^[A-Za-z ]+$/, "Only letters and spaces").optional(),
  description: z.string().max(255).optional(),
});
