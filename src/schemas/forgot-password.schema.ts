import { z } from "zod";

export const forgotPasswordSchema = z.object({
  email: z
    .string({ error: (issue) => issue.input === undefined ? "Vui lòng nhập email" : undefined })
    .min(1, "Vui lòng nhập email")
    .email("Email không hợp lệ")
    .trim(),
});

export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;
