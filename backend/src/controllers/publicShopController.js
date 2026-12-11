import Shop from '../models/shop.js';

export async function getPublicShop(request, response, next) {
  try {
    const shop = await Shop.findOne({
      slug: request.params.slug,
      active: true,
      googleReviewUrl: { $ne: '' }
    }).select('businessName primaryCategory city googleReviewUrl keywords logoUrl slug');
    if (!shop) return response.status(404).json({ error: 'This shop QR page is unavailable.' });
    response.json(shop);
  } catch (error) {
    next(error);
  }
}
