import mongoose, { Schema, models } from 'mongoose';

const UserSchema = new Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['user', 'admin', 'moderator', 'instructor'], default: 'user' },
  preferredLocale: { type: String, enum: ['bn', 'en'], default: 'bn' },
  theme: { type: String, enum: ['paper', 'night'], default: 'paper' },
  refreshTokenHash: { type: String, default: null, select: false },
}, { timestamps: true, collection: 'users' });

export default models.User || mongoose.model('User', UserSchema);
