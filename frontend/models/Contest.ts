import mongoose, { Schema, models } from 'mongoose';
const EntrySchema = new Schema({ artworkId: { type: Schema.Types.ObjectId, ref: 'Artwork', required: true }, userId: { type: Schema.Types.ObjectId, ref: 'User', required: true }, submittedAt: { type: Date, default: Date.now } }, { _id: false });
const VoteSchema = new Schema({ userId: { type: Schema.Types.ObjectId, ref: 'User', required: true }, artworkId: { type: Schema.Types.ObjectId, ref: 'Artwork', required: true }, votedAt: { type: Date, default: Date.now } }, { _id: false });
const ContestSchema = new Schema({
  title: { type: String, required: true, trim: true, maxlength: 100 },
  theme: { type: String, required: true, trim: true, maxlength: 240 },
  startsAt: { type: Date, required: true },
  endsAt: { type: Date, required: true },
  status: { type: String, enum: ['scheduled', 'open', 'closed'], default: 'scheduled', index: true },
  entries: { type: [EntrySchema], default: [] },
  votes: { type: [VoteSchema], default: [] },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true, collection: 'contests' });
export default models.Contest || mongoose.model('Contest', ContestSchema);
