import { z } from 'zod';

function isGoogleReviewUrl(value) {
  if (!value) return true;
  try {
    const url = new URL(value);
    const hostname = url.hostname.toLowerCase();
    return url.protocol === 'https:'
      && (hostname === 'google.com'
        || hostname.endsWith('.google.com')
        || hostname === 'g.page'
        || hostname.endsWith('.g.page')
        || hostname === 'maps.app.goo.gl');
  } catch {
    return false;
  }
}

function isHttpsUrl(value) {
  if (!value) return true;
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

const shopFields = {
  businessName: z.string().trim().min(2).max(100),
  primaryCategory: z.string().trim().min(2).max(80),
  city: z.string().trim().min(2).max(120),
  googleReviewUrl: z.string().trim().default('').refine(isGoogleReviewUrl, 'Enter an official HTTPS Google review URL.'),
  keywords: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  logoUrl: z.string().trim().default('').refine(isHttpsUrl, 'Logo URL must use HTTPS.'),
  active: z.boolean().default(true)
};

function requireReviewUrlWhenActive(value, context) {
  if (value.active && !value.googleReviewUrl) {
    context.addIssue({
      code: 'custom',
      path: ['googleReviewUrl'],
      message: 'An active shop must have its official Google review URL.'
    });
  }
}

export const createShopSchema = z.object(shopFields).strict().superRefine(requireReviewUrlWhenActive);
export const updateShopSchema = z.object({
  businessName: shopFields.businessName.optional(),
  primaryCategory: shopFields.primaryCategory.optional(),
  city: shopFields.city.optional(),
  googleReviewUrl: z.string().trim().refine(isGoogleReviewUrl, 'Enter an official HTTPS Google review URL.').optional(),
  keywords: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
  logoUrl: z.string().trim().refine(isHttpsUrl, 'Logo URL must use HTTPS.').optional(),
  active: z.boolean().optional()
}).strict();
