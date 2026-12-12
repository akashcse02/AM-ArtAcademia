import mongoose, { Schema, models } from 'mongoose';
const ContentOverrideSchema = new Schema({
  contentType: { type: String, enum: ['template', 'lesson'], required: true },
  contentId: { type: String, required: true },
  enabled: { type: Boolean, default: true },
  updatedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true, collection: 'content_overrides' });
ContentOverrideSchema.index({ contentType: 1, contentId: 1 }, { unique: true });
export default models.ContentOverride || mongoose.model('ContentOverride', ContentOverrideSchema);
