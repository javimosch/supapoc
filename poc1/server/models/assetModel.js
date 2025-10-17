const mongoose = require('mongoose');

const assetSchema = new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  originalPath: { type: String, required: true },
  processedPath: String,
  type: { type: String, enum: ['image', 'video'], required: true },
  status: { 
    type: String, 
    enum: ['queued', 'processing', 'done', 'failed'],
    default: 'queued'
  },
  options: {
    zoom: Number,
    background: String,
    textOverlay: String,
    frame: String,
    effects: [String]
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Asset', assetSchema);