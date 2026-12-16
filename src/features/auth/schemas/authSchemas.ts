import { z } from 'zod';

export const emailSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Please enter a valid email address.')
    .email('Please enter a valid email address.'),
});

export const phoneSchema = z.object({
  phone: z
    .string()
    .trim()
    .refine((val) => {
      const digits = val.replace(/\D/g, '');
      return digits.length >= 10 && digits.length <= 15;
    }, 'Please enter a valid mobile number.'),
});

export const loginPasswordSchema = z.object({
  password: z.string().min(1, 'Please enter your password.'),
});

export const createPasswordSchema = z.object({
  password: z
    .string()
    .min(8, 'Password must be 8+ characters and include a letter, a number, and a symbol.')
    .regex(/[A-Za-z]/, 'Password must be 8+ characters and include a letter, a number, and a symbol.')
    .regex(/[0-9]/, 'Password must be 8+ characters and include a letter, a number, and a symbol.')
    .regex(/[^A-Za-z0-9]/, 'Password must be 8+ characters and include a letter, a number, and a symbol.'),
});

export const otpSchema = z.object({
  code: z
    .string()
    .length(6, 'Please enter the 6-digit verification code.')
    .regex(/^\d{6}$/, 'Verification code must contain only digits.'),
});

export type EmailFormValues = z.infer<typeof emailSchema>;
export type PhoneFormValues = z.infer<typeof phoneSchema>;
export type LoginPasswordFormValues = z.infer<typeof loginPasswordSchema>;
export type CreatePasswordFormValues = z.infer<typeof createPasswordSchema>;
export type OtpFormValues = z.infer<typeof otpSchema>;
