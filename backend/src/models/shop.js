import mongoose from 'mongoose';

const shopSchema = new mongoose.Schema({
  businessName: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  primaryCategory: { type: String, required: true, trim: true, maxlength: 80 },
  city: { type: String, required: true, trim: true, maxlength: 120 },
  googleReviewUrl: { type: String, trim: true, default: '' },
  keywords: {
    type: [{ type: String, trim: true, maxlength: 40 }],
    default: [],
    validate: [(values) => values.length <= 20, 'A shop may have at most 20 keywords.']
  },
  logoUrl: { type: String, trim: true, default: '' },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 140 },
  active: { type: Boolean, default: true, required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  analytics: {
    scans: { type: Number, min: 0, default: 0 },
    draftsGenerated: { type: Number, min: 0, default: 0 }
  }
}, { timestamps: true });

shopSchema.index({ createdAt: -1 });

export default mongoose.model('Shop', shopSchema);
