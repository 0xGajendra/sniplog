const mongoose = require('mongoose');

const ProjectSchema = new mongoose.Schema({
  name: { type: String, required: true },
  apiKey: { type: String, required: true, unique: true, index: true },
  description: String,
  // Owner of the project - only one owner per project
  owner: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  // Team members with different roles
  teamMembers: [{
    user: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'User',
      required: true
    },
    role: { 
      type: String, 
      enum: ['owner', 'dev', 'viewer'], 
      default: 'viewer' 
    },
    addedAt: { type: Date, default: Date.now }
  }],
  settings: {
    notificationsEnabled: { type: Boolean, default: true },
    discordWebhook: String,
    slackWebhook: String,
    emails: [String],
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  timestamps: true
});

const { encrypt, decrypt } = require('../utils/encryption');

// Pre-save hook to encrypt sensitive fields
ProjectSchema.pre('save', function(next) {
  if (this.isModified('settings.discordWebhook') && this.settings.discordWebhook) {
    this.settings.discordWebhook = encrypt(this.settings.discordWebhook);
  }
  if (this.isModified('settings.slackWebhook') && this.settings.slackWebhook) {
    this.settings.slackWebhook = encrypt(this.settings.slackWebhook);
  }
  next();
});

// Method to get decrypted settings
ProjectSchema.methods.getDecryptedSettings = function() {
  return {
    ...this.settings.toObject(),
    discordWebhook: this.settings.discordWebhook ? decrypt(this.settings.discordWebhook) : undefined,
    slackWebhook: this.settings.slackWebhook ? decrypt(this.settings.slackWebhook) : undefined,
  };
};

// Index for finding projects by team member
ProjectSchema.index({ 'teamMembers.user': 1 });
ProjectSchema.index({ owner: 1 });

module.exports = mongoose.model('Project', ProjectSchema);

