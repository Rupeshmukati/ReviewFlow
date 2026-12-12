import { ZodError, z } from 'zod';
import FeedbackLog from '../models/FeedbackLog.js';
import Shop from '../models/shop.js';
import { createReviewDrafts, getAllowedExperienceTags } from '../services/aiService.js';

export const draftSchema = z.object({
  slug: z.string().trim().min(1).max(140),
  selectedTags: z.array(z.string().trim().min(1).max(60)).max(2).default([]),
  useAi: z.boolean().default(true)
}).strict();

export async function generateDrafts(request, response, next) {
  try {
    const input = draftSchema.parse(request.body);
    const shop = await Shop.findOne({
      slug: input.slug,
      active: true,
      googleReviewUrl: { $ne: '' }
    }).select('businessName primaryCategory city keywords googleReviewUrl');
    if (!shop) return response.status(404).json({ error: 'This shop QR page is unavailable.' });

    const selectedTags = [...new Set(input.selectedTags.map((tag) => tag.trim()))];
    const allowedTags = new Set(getAllowedExperienceTags(shop.keywords).map((tag) => tag.toLocaleLowerCase()));
    if (selectedTags.some((tag) => !allowedTags.has(tag.toLocaleLowerCase()))) {
      return response.status(400).json({ error: 'One or more selected experience tags are not available.' });
    }
    if (selectedTags.length === 0) {
      return response.status(400).json({ error: 'Select at least one detail from your experience to create review options.' });
    }

    const result = await createReviewDrafts({
      shop,
      selectedTags,
      useAi: input.useAi
    });
    await Shop.updateOne(
      { _id: shop._id },
      { $inc: { 'analytics.draftsGenerated': result.drafts.length } }
    );
    try {
      await FeedbackLog.create({
        shopId: shop._id,
        eventType: 'draft_generated',
        selectedTags,
        draftsGenerated: result.drafts.length
      });
    } catch (error) {
      console.error('Unable to write draft analytics:', error);
    }
    response.json(result);
  } catch (error) {
    if (error instanceof ZodError) {
      return response.status(400).json({ error: error.issues[0]?.message || 'Invalid review request.' });
    }
    next(error);
  }
}

const copiedSchema = z.object({
  slug: z.string().trim().min(1).max(140)
}).strict();

export async function logReviewCopied(request, response, next) {
  try {
    const { slug } = copiedSchema.parse(request.body);
    const shop = await Shop.findOne({
      slug,
      active: true,
      googleReviewUrl: { $ne: '' }
    }).select('_id');
    if (!shop) return response.status(404).json({ error: 'This shop QR page is unavailable.' });

    await FeedbackLog.create({ shopId: shop._id, eventType: 'review_copied' });
    response.status(204).end();
  } catch (error) {
    if (error instanceof ZodError) {
      return response.status(400).json({ error: error.issues[0]?.message || 'Invalid review request.' });
    }
    next(error);
  }
}
