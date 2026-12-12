import FeedbackLog from '../models/FeedbackLog.js';
import Shop from '../models/shop.js';

export async function getPublicShop(request, response, next) {
  try {
    const shop = await Shop.findOneAndUpdate(
      {
        slug: request.params.slug,
        active: true,
        googleReviewUrl: { $ne: '' }
      },
      { $inc: { 'analytics.scans': 1 } },
      {
        returnDocument: 'after',
        select: 'businessName primaryCategory city googleReviewUrl keywords logoUrl slug'
      }
    );
    if (!shop) return response.status(404).json({ error: 'This shop QR page is unavailable.' });

    try {
      await FeedbackLog.create({ shopId: shop._id, eventType: 'qr_scan' });
    } catch (error) {
      console.error('Unable to write QR scan analytics:', error);
    }

    response.json(shop);
  } catch (error) {
    next(error);
  }
}
