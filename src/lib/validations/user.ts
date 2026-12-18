import { z } from "zod";

const utf8ByteLength = (value: string): number =>
  new TextEncoder().encode(value).length;

export const createUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must contain at least 2 characters")
    .max(100, "Name cannot exceed 100 characters"),
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Invalid email address")
    .transform((value) => value.toLowerCase()),
  password: z
    .string()
    .min(8, "Password must contain at least 8 characters")
    .refine(
      (value) => utf8ByteLength(value) <= 72,
      "Password cannot exceed 72 UTF-8 bytes"
    ),
});

export type CreateUserFormValues = z.infer<typeof createUserSchema>;

export const updateUserSchema = z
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
      .email("Invalid email address")
      .transform((value) => value.toLowerCase()),
    isActive: z.boolean(),
  });

export type UpdateUserFormValues = z.infer<typeof updateUserSchema>;
