import mongoose from 'mongoose';

const feedbackLogSchema = new mongoose.Schema({
  shopId: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop', required: true, index: true },
  eventType: { type: String, enum: ['qr_scan', 'draft_generated', 'review_copied'], required: true },
  selectedTags: {
    type: [String],
    default: [],
    validate: [(values) => values.length <= 2, 'A log may contain at most 2 selected tags.']
  },
  draftsGenerated: { type: Number, min: 0, max: 2, default: 0 }
}, { timestamps: { createdAt: true, updatedAt: false }, strict: 'throw' });

feedbackLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 90 });

export default mongoose.model('FeedbackLog', feedbackLogSchema);
