import { ZodError } from 'zod';
import Shop from '../models/shop.js';
import { createShopSchema, updateShopSchema } from '../validators/shop.js';
import { createShopSlug } from '../utils/shopSlug.js';

function editableFields(shop) {
  return {
    businessName: shop.businessName,
    primaryCategory: shop.primaryCategory,
    city: shop.city,
    googleReviewUrl: shop.googleReviewUrl,
    keywords: shop.keywords,
    logoUrl: shop.logoUrl,
    active: shop.active
  };
}

function uniqueKeywords(keywords) {
  return [...new Map(keywords.map((keyword) => [keyword.toLocaleLowerCase(), keyword])).values()];
}

export async function getShops(_request, response, next) {
  try {
    response.json(await Shop.find().sort({ createdAt: -1 }).populate('createdBy', 'name email role'));
  } catch (error) {
    next(error);
  }
}

export async function getShop(request, response, next) {
  try {
    const shop = await Shop.findOne({ slug: request.params.slug }).populate('createdBy', 'name email role');
    if (!shop) return response.status(404).json({ error: 'Shop not found.' });
    response.json(shop);
  } catch (error) {
    next(error);
  }
}

export async function postShop(request, response, next) {
  try {
    const input = createShopSchema.parse(request.body);
    const shop = await Shop.create({
      ...input,
      keywords: uniqueKeywords(input.keywords),
      slug: createShopSlug(input.businessName),
      createdBy: request.user._id
    });
    response.status(201).json(shop);
  } catch (error) {
    if (error instanceof ZodError) {
      return response.status(400).json({ error: error.issues[0]?.message || 'Invalid shop details.' });
    }
    next(error);
  }
}

export async function updateShop(request, response, next) {
  try {
    const changes = updateShopSchema.parse(request.body);
    const shop = await Shop.findOne({ slug: request.params.slug });
    if (!shop) return response.status(404).json({ error: 'Shop not found.' });

    const updated = createShopSchema.parse({ ...editableFields(shop), ...changes });
    Object.assign(shop, updated, { keywords: uniqueKeywords(updated.keywords) });
    await shop.save();
    response.json(shop);
  } catch (error) {
    if (error instanceof ZodError) {
      return response.status(400).json({ error: error.issues[0]?.message || 'Invalid shop details.' });
    }
    next(error);
  }
}

export async function deleteShop(request, response, next) {
  try {
    const shop = await Shop.findOneAndDelete({ slug: request.params.slug });
    if (!shop) return response.status(404).json({ error: 'Shop not found.' });
    response.status(204).end();
  } catch (error) {
    next(error);
  }
}
