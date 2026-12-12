import mongoose, { Schema, models } from 'mongoose';
const FollowSchema = new Schema({
  followerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  followingId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
}, { timestamps: true });
FollowSchema.index({ followerId: 1, followingId: 1 }, { unique: true });
export default models.Follow || mongoose.model('Follow', FollowSchema);
