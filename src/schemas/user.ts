import { z } from "zod";

export const userUpdateSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters").max(50, "Username cannot be longer than 50 characters").regex(/^[A-Za-z0-9_.-]+$/, "Only letters, numbers, _ . -").optional(),
  email: z.string().email("Please enter a valid email address").optional(),
  full_name: z.string().min(2, "Full name must be at least 2 characters").max(100, "Full name cannot be longer than 100 characters").regex(/^[A-Za-z ]+$/, "Only letters and spaces").optional().or(z.literal("")),
  role: z.string().optional(),
  program_id: z.string().optional(),
  semester_id: z.string().optional(),
  phone_number: z.string().max(50, "Phone number cannot be longer than 50 characters").regex(/^\+?[0-9 ]*$/, "Only numbers, spaces and + allowed").optional().or(z.literal("")),
  parent_number: z.string().max(50, "Parent phone number cannot be longer than 50 characters").regex(/^\+?[0-9 ]*$/, "Only numbers, spaces and + allowed").optional().or(z.literal("")),
  parent_email: z.string().email("Please enter a valid parent email address").optional().or(z.literal("")),
});
