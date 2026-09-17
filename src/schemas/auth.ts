import { z } from "zod";

export const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters").max(50).regex(/^[A-Za-z0-9_.-]+$/, "Username can only contain letters, numbers, _ . -"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirm_password: z.string().min(1, "Please confirm your password"),
  full_name: z.string().min(2, "Full name must be at least 2 characters").max(100).regex(/^[A-Za-z ]+$/, "Only letters and spaces allowed").optional().or(z.literal("")),
  phone_number: z.string().max(50).regex(/^\+?[0-9 ]*$/, "Only numbers, spaces and + allowed").optional().or(z.literal("")),
  parent_number: z.string().max(50).regex(/^\+?[0-9 ]*$/, "Only numbers, spaces and + allowed").optional().or(z.literal("")),
  parent_email: z.string().email().optional().or(z.literal("")),
}).refine((data) => data.password === data.confirm_password, {
  message: "Passwords do not match",
  path: ["confirm_password"],
});

export const changePasswordSchema = z.object({
  current_password: z.string().min(1, "Current password is required"),
  new_password: z.string().min(8, "New password must be at least 8 characters"),
  confirm_password: z.string().min(1, "Please confirm your password"),
}).refine((data) => data.new_password === data.confirm_password, {
  message: "Passwords do not match",
  path: ["confirm_password"],
});
