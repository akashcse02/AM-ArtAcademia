import mongoose, { Schema, models } from 'mongoose';

const CommentSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  userName: { type: String, required: true, trim: true, maxlength: 60 },
  body: { type: String, required: true, trim: true, maxlength: 700 },
}, { timestamps: true });

const ReportSchema = new Schema({
  reporterId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  reason: { type: String, required: true, enum: ['spam', 'copyright', 'inappropriate', 'harassment', 'other'] },
  details: { type: String, trim: true, maxlength: 500, default: '' },
  status: { type: String, enum: ['open', 'reviewed', 'dismissed'], default: 'open' },
}, { timestamps: true });

const ArtworkSchema = new Schema({
  authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  authorName: { type: String, required: true, trim: true, maxlength: 60 },
  sourceProjectId: { type: Schema.Types.ObjectId, ref: 'Project', default: null },
  title: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  description: { type: String, trim: true, maxlength: 600, default: '' },
  imageUrl: { type: String, default: '' },
  imageData: { type: String, default: '' },
  tags: { type: [String], default: [], validate: (value: string[]) => value.length <= 8 },
  likes: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  comments: { type: [CommentSchema], default: [] },
  reports: { type: [ReportSchema], default: [] },
  moderationStatus: { type: String, enum: ['active', 'hidden', 'removed'], default: 'active', index: true },
  shareSlug: { type: String, required: true, unique: true, index: true },
}, { timestamps: true, collection: 'artworks' });

export default (models.Artwork as mongoose.Model<any>) || mongoose.model('Artwork', ArtworkSchema);
