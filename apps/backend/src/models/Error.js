const mongoose = require('mongoose');

const ErrorSchema = new mongoose.Schema({
  projectKey: { type: String, required: true, index: true },
  fingerprint: { type: String, required: true, index: true },
  message: String,
  stack: String,
  url: String,
  line: Number,
  column: Number,
  browser: {
    name: String,
    version: String,
    os: String
  },
  device: String,
  sessionId: String,
  metadata: Object,
  occurrenceCount: { type: Number, default: 1 },
  firstSeen: { type: Date, default: Date.now },
  lastSeen: { type: Date, default: Date.now },
  status: { type: String, default: 'New', enum: ['New', 'Investigating', 'Resolved', 'Ignored'] },
  assignedTo: String,
}, {
  timestamps: true
});

// Compound index for deduplication
ErrorSchema.index({ projectKey: 1, fingerprint: 1, lastSeen: -1 });

module.exports = mongoose.model('Error', ErrorSchema);
