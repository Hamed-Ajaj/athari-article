import { z } from "zod";

const requiredText = z.string().trim().min(1, "هذا الحقل مطلوب");

export const loginSchema = z.object({
  email: z.email("البريد الإلكتروني غير صحيح").trim().toLowerCase(),
  password: z.string().min(8, "كلمة المرور قصيرة"),
});

export const postSchema = z.object({
  title: requiredText.max(220),
  slug: requiredText.max(240),
  excerpt: requiredText.max(500),
  content: requiredText,
  coverImage: z
    .string()
    .trim()
    .url("الرابط غير صحيح")
    .optional()
    .or(z.literal("")),
  categoryIds: z.array(z.coerce.number().int().positive()).default([]),
  tagIds: z.array(z.coerce.number().int().positive()).default([]),
  seoTitle: z.string().trim().max(220).optional().or(z.literal("")),
  seoDescription: z.string().trim().max(320).optional().or(z.literal("")),
  canonicalUrl: z
    .string()
    .trim()
    .url("الرابط غير صحيح")
    .optional()
    .or(z.literal("")),
});

export const userSchema = z.object({
  name: requiredText.max(120),
  username: requiredText
    .regex(/^[a-z0-9_-]+$/i, "اسم المستخدم حروف وأرقام فقط")
    .max(80),
  email: z.email("البريد الإلكتروني غير صحيح").trim().toLowerCase(),
  password: z.string().min(10, "كلمة المرور يجب ألا تقل عن 10 أحرف"),
  role: z.enum(["ADMIN", "EDITOR", "AUTHOR"]),
  bio: z.string().trim().optional().or(z.literal("")),
});

export const taxonomySchema = z.object({
  name: requiredText.max(120),
  slug: requiredText.max(160),
  description: z.string().trim().optional().or(z.literal("")),
});

export const tagSchema = z.object({
  name: requiredText.max(80),
  slug: requiredText.max(120),
});

export const settingsSchema = z.object({
  siteName: requiredText.max(140),
  siteDescription: requiredText.max(280),
  siteUrl: z.string().trim().url("رابط الموقع غير صحيح"),
  defaultSeoImage: z
    .string()
    .trim()
    .url("الرابط غير صحيح")
    .optional()
    .or(z.literal("")),
});
