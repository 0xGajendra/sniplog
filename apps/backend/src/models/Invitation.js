const mongoose = require('mongoose');
const crypto = require('crypto');

const InvitationSchema = new mongoose.Schema({
    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
        required: true,
        index: true
    },
    email: {
        type: String,
        required: true,
        lowercase: true
    },
    token: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    role: {
        type: String,
        enum: ['dev', 'viewer'],
        default: 'viewer'
    },
    invitedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    expiresAt: {
        type: Date,
        required: true
    },
    acceptedAt: {
        type: Date
    },
    status: {
        type: String,
        enum: ['pending', 'accepted', 'expired', 'cancelled'],
        default: 'pending'
    }
}, {
    timestamps: true
});

// Generate a secure random token
InvitationSchema.statics.generateToken = function () {
    return crypto.randomBytes(32).toString('hex');
};

// Check if invitation is valid (not expired and pending)
InvitationSchema.methods.isValid = function () {
    return this.status === 'pending' && new Date() < this.expiresAt;
};

// Index for finding invitations by project and email
InvitationSchema.index({ project: 1, email: 1 });
// Index for cleanup of expired invitations
InvitationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('Invitation', InvitationSchema);
