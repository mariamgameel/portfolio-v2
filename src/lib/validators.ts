import { z } from 'zod';
import { SKILL_CATEGORIES } from '../types/portfolio';

export const ALLOWED_IMAGE_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp'] as const;
export const ALLOWED_PDF_MIME_TYPES = ['application/pdf'] as const;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB

export function isSafeUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const optionalSafeUrlSchema = z
  .string()
  .trim()
  .refine(isSafeUrl, 'URL must start with https://, http://, or /');

export const profileSchema = z.object({
  display_name: z.string().trim().min(2, 'Display name is required'),
  role_title: z.string().trim().min(2, 'Role title is required'),
  headline: z.string().trim().min(4, 'Headline is required'),
  short_intro: z.string().trim().min(10, 'Short introduction is required'),
  about_story: z.string().trim().min(20, 'Biography is required'),
  engineering_approach: z.string().trim().min(10, 'Engineering approach is required'),
  currently_exploring: z.string().trim(),
  portrait_url: optionalSafeUrlSchema,
  email: z.string().trim().email('Valid email is required'),
  phone: z.string().trim(),
  linkedin_url: optionalSafeUrlSchema,
  github_url: optionalSafeUrlSchema,
  extra_links: z.array(
    z.object({
      label: z.string().trim().min(1, 'Link label required'),
      url: z
        .string()
        .trim()
        .min(1, 'URL required')
        .refine(isSafeUrl, 'URL must start with https:// or http://'),
    }),
  ),
  calm_mode_default: z.boolean(),
  published: z.boolean(),
});

export const projectSchema = z.object({
  title: z.string().trim().min(2, 'Project title is required'),
  slug: z
    .string()
    .trim()
    .min(2, 'Slug is required')
    .regex(/^[a-z0-9-]+$/, 'Slug must contain lowercase letters, numbers, and hyphens only'),
  short_description: z.string().trim().min(10, 'Short description is required'),
  full_description: z.string().trim(),
  problem_statement: z.string().trim(),
  challenges_solutions: z.string().trim(),
  technologies: z.array(z.string().trim().min(1)).min(1, 'Add at least one technology'),
  key_features: z.array(z.string().trim().min(1)),
  thumbnail_url: optionalSafeUrlSchema,
  github_url: optionalSafeUrlSchema,
  live_demo_url: optionalSafeUrlSchema,
  status: z.enum(['draft', 'published']),
  is_featured: z.boolean(),
  display_order: z.number().int().min(0),
});

export const skillSchema = z.object({
  name: z.string().trim().min(1, 'Skill name is required'),
  category: z.enum(SKILL_CATEGORIES as [string, ...string[]]),
  subgroup: z.string().trim(),
  display_order: z.number().int().min(0),
  published: z.boolean(),
});

export const experienceSchema = z.object({
  role: z.string().trim().min(2, 'Role is required'),
  organization: z.string().trim().min(2, 'Organization is required'),
  employment_type: z.string().trim(),
  start_date: z.string().trim().min(2, 'Start date is required'),
  end_date: z.string().trim(),
  description: z.string().trim(),
  highlights: z.array(z.string().trim().min(1)),
  display_order: z.number().int().min(0),
  published: z.boolean(),
});

export const educationSchema = z.object({
  degree: z.string().trim().min(2, 'Degree or program is required'),
  institution: z.string().trim().min(2, 'Institution is required'),
  start_year: z.string().trim().min(2, 'Start year is required'),
  end_year: z.string().trim(),
  description: z.string().trim(),
  highlights: z.array(z.string().trim().min(1)),
  display_order: z.number().int().min(0),
  published: z.boolean(),
});

export const certificationSchema = z.object({
  title: z.string().trim().min(2, 'Certification title is required'),
  issuer: z.string().trim().min(2, 'Issuing organization is required'),
  issue_date: z.string().trim(),
  credential_url: optionalSafeUrlSchema,
  image_url: optionalSafeUrlSchema,
  category: z.string().trim().min(1, 'Category is required'),
  display_order: z.number().int().min(0),
  published: z.boolean(),
});

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number])) {
    return 'Only PNG, JPEG, and WebP images are allowed.';
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return 'Image size must be 5 MB or less.';
  }
  return null;
}

export function validatePdfFile(file: File): string | null {
  if (!ALLOWED_PDF_MIME_TYPES.includes(file.type as (typeof ALLOWED_PDF_MIME_TYPES)[number])) {
    return 'Only PDF files are allowed.';
  }
  if (file.size > MAX_PDF_BYTES) {
    return 'PDF size must be 10 MB or less.';
  }
  return null;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
