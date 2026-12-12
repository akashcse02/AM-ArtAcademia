import mongoose, { Schema, models } from 'mongoose';
const ProjectSchema = new Schema({ userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true }, title: { type: String, default: 'Untitled artwork' }, imageUrl: String, data: { type: Schema.Types.Mixed }, updatedAt: { type: Date, default: Date.now } }, { timestamps: true });
export default models.Project || mongoose.model('Project', ProjectSchema);
