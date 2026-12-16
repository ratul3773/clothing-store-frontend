import { z } from "zod";
import {
  otpSchema,
  passwordRule,
} from "@/components/common/auth/auth.schemas";

export const requestResetSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
});

export const resetPasswordSchema = z
  .object({
    otp: otpSchema.shape.otp,
    password: passwordRule,
    confirmPassword: z.string().min(1, "Please confirm your password").max(128),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export type RequestResetValues = z.infer<typeof requestResetSchema>;
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
