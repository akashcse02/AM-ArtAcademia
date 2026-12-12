import { z } from 'zod';

export const localeSchema = z.enum(['bn', 'en']);
export const themeSchema = z.enum(['paper', 'night']);

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(60),
  email: z.email().trim().max(254),
  password: z.string().min(8, 'Password must be at least 8 characters.').max(72),
});

export const loginSchema = z.object({
  email: z.email().trim().max(254),
  password: z.string().min(1).max(72),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  preferredLocale: localeSchema.optional(),
  theme: themeSchema.optional(),
}).refine((value) => Object.keys(value).length > 0, {
  message: 'Provide at least one profile field to update.',
});

export type Locale = z.infer<typeof localeSchema>;
export type StudioTheme = z.infer<typeof themeSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin' | 'moderator' | 'instructor';
  preferredLocale: Locale;
  theme: StudioTheme;
  createdAt: string;
}
