import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z
    .string()
    .min(12, "Password must contain at least 12 characters")
    .regex(/[a-z]/, "Password must contain a lowercase letter")
    .regex(/[A-Z]/, "Password must contain an uppercase letter")
    .regex(/[0-9]/, "Password must contain a number"),
  displayName: z.string().trim().min(2).max(100),
  role: z.enum([
    "FARMER",
    "BUYER",
    "COOPERATIVE",
    "COORDINATOR",
    "TRANSPORT_OPERATOR",
    "DRIVER",
    "STORAGE_OPERATOR",
  ]),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(1).max(200),
});
