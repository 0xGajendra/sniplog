const mongoose = require('mongoose');

const WebhookSchema = new mongoose.Schema({
    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
        required: true,
        index: true
    },
    name: {
        type: String,
        default: 'Webhook'
    },
    url: {
        type: String,
        required: true
    },
    events: [{
        type: String,
        enum: ['error.new', 'error.status_changed', 'error.assigned'],
        required: true
    }],
    secret: {
        type: String
    },
    active: {
        type: Boolean,
        default: true
    },
    lastTriggeredAt: {
        type: Date
    },
    lastStatus: {
        type: Number
    },
    failureCount: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// Index for finding webhooks by project
WebhookSchema.index({ project: 1, active: 1 });

module.exports = mongoose.model('Webhook', WebhookSchema);
