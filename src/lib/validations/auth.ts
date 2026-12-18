import { z } from "zod";

const utf8ByteLength = (value: string): number =>
  new TextEncoder().encode(value).length;

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Please provide a valid email address")
    .max(254, "Email is too long")
    .transform((value) => value.toLowerCase()),
  password: z.string().min(1, "Password is required"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must contain at least 2 characters")
      .max(100, "Name cannot exceed 100 characters"),
    email: z
      .string()
      .trim()
      .min(1, "Email is required")
      .email("Please provide a valid email address")
      .max(254, "Email is too long")
      .transform((value) => value.toLowerCase()),
    password: z
      .string()
      .min(8, "Password must contain at least 8 characters")
      .refine(
        (value) => utf8ByteLength(value) <= 72,
        "Password cannot exceed 72 bytes"
      ),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;
