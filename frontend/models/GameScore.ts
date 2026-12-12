import mongoose, { Schema, models } from 'mongoose';
const GameScoreSchema = new Schema({ userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true }, userName: { type: String, required: true }, gameId: { type: String, required: true, index: true }, score: { type: Number, required: true, min: 0, max: 1000 }, difficulty: { type: String, enum: ['easy','medium','hard'], required: true } }, { timestamps: true, collection: 'arcade_scores' });
GameScoreSchema.index({ gameId: 1, score: -1, createdAt: -1 });
export default models.GameScore || mongoose.model('GameScore', GameScoreSchema);
