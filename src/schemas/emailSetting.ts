import { z } from "zod";

export const emailSettingSchema = z.object({
  provider: z.string().min(1, "Provider is required"),
  server: z.string().min(1, "SMTP server is required").max(255),
  port: z.number().int("Port must be a number").min(1, "Port must be at least 1").max(65535, "Port must be at most 65535"),
  sender_name: z.string().min(1, "Sender name is required").max(255),
  sender_email: z.string().email("Invalid email address"),
  username: z.string().min(1, "SMTP username is required").max(255),
  password: z.string().max(512).optional(),
});