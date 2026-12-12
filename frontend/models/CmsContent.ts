import mongoose, { Schema, models } from 'mongoose';
const CmsContentSchema = new Schema({
  contentType: { type: String, enum: ['lesson','template','game','badge'], required: true, index: true },
  slug: { type: String, required: true, trim: true, lowercase: true },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, default: '', maxlength: 1000 },
  body: { type: Schema.Types.Mixed, default: {} },
  tags: { type: [String], default: [] },
  status: { type: String, enum: ['draft','published','archived'], default: 'draft', index: true },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  updatedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true, collection: 'cms_content' });
CmsContentSchema.index({ contentType: 1, slug: 1 }, { unique: true });
export default models.CmsContent || mongoose.model('CmsContent', CmsContentSchema);
