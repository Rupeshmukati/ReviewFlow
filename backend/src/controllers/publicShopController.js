import FeedbackLog from '../models/FeedbackLog.js';
import Shop from '../models/shop.js';

export async function redirectToPublicShop(request, response, next) {
  try {
    const shop = await Shop.findOneAndUpdate(
      { slug: request.params.slug, active: true, googleReviewUrl: { $ne: '' } },
      { $inc: { 'analytics.scans': 1 } },
      { new: true, select: 'slug' }
    );
    if (!shop) return response.status(404).json({ error: 'This shop QR page is unavailable.' });

    try {
      await FeedbackLog.create({ shopId: shop._id, eventType: 'qr_scan' });
    } catch (error) {
      console.error('Unable to write QR scan analytics:', error);
    }
    const frontendUrl = process.env.FRONTEND_URL || 'http://127.0.0.1:5173';
    response.redirect(302, `${frontendUrl}/#/r/${encodeURIComponent(shop.slug)}`);
  } catch (error) {
    next(error);
  }
}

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
