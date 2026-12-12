import mongoose, { Schema, models } from 'mongoose';
const AiUsageSchema = new Schema({ userId: { type: Schema.Types.ObjectId, ref: 'User', required: true }, day: { type: String, required: true }, requests: { type: Number, default: 0 } }, { timestamps: true, collection: 'ai_usage' });
AiUsageSchema.index({ userId: 1, day: 1 }, { unique: true });
export default models.AiUsage || mongoose.model('AiUsage', AiUsageSchema);
