import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema({
  videoId: { type: String, required: true, index: true },
  videoTitle: { type: String },
  content: { type: String, default: '' },
  updatedAt: { type: Date, default: Date.now }
});

noteSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

export default mongoose.model('Note', noteSchema);
