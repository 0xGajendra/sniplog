const Webhook = require('../models/Webhook');
const Project = require('../models/Project');
const https = require('https');
const http = require('http');
const crypto = require('crypto');

// Get webhooks for a project
const getWebhooks = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user._id;

        // Verify user has access to project
        const project = await Project.findOne({
            _id: id,
            $or: [
                { owner: userId },
                { 'teamMembers.user': userId }
            ]
        });

        if (!project) {
            return res.status(404).json({ error: 'Project not found or unauthorized' });
        }

        const webhooks = await Webhook.find({ project: id }).sort({ createdAt: -1 });
        return res.json({ webhooks });
    } catch (err) {
        console.error('[sniplog] getWebhooks error', err);
        return res.status(500).json({ error: 'internal' });
    }
};

// Create a webhook
const createWebhook = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, url, events } = req.body;
        const userId = req.user._id;

        if (!url || !events || events.length === 0) {
            return res.status(400).json({ error: 'URL and at least one event are required' });
        }

        // Verify user is owner/dev
        const project = await Project.findOne({
            _id: id,
            $or: [
                { owner: userId },
                { teamMembers: { $elemMatch: { user: userId, role: { $in: ['owner', 'dev'] } } } }
            ]
        });

        if (!project) {
            return res.status(404).json({ error: 'Project not found or unauthorized' });
        }

        // Generate secret for webhook signature verification
        const secret = crypto.randomBytes(32).toString('hex');

        const webhook = new Webhook({
            project: id,
            name: name || 'Webhook',
            url,
            events,
            secret
        });

        await webhook.save();
        return res.status(201).json(webhook);
    } catch (err) {
        console.error('[sniplog] createWebhook error', err);
        return res.status(500).json({ error: 'internal' });
    }
};

// Update a webhook
const updateWebhook = async (req, res) => {
    try {
        const { id, webhookId } = req.params;
        const { name, url, events, active } = req.body;
        const userId = req.user._id;

        // Verify user is owner/dev
        const project = await Project.findOne({
            _id: id,
            $or: [
                { owner: userId },
                { teamMembers: { $elemMatch: { user: userId, role: { $in: ['owner', 'dev'] } } } }
            ]
        });

        if (!project) {
            return res.status(404).json({ error: 'Project not found or unauthorized' });
        }

        const webhook = await Webhook.findOne({ _id: webhookId, project: id });
        if (!webhook) {
            return res.status(404).json({ error: 'Webhook not found' });
        }

        if (name !== undefined) webhook.name = name;
        if (url !== undefined) webhook.url = url;
        if (events !== undefined) webhook.events = events;
        if (active !== undefined) webhook.active = active;

        await webhook.save();
        return res.json(webhook);
    } catch (err) {
        console.error('[sniplog] updateWebhook error', err);
        return res.status(500).json({ error: 'internal' });
    }
};

// Delete a webhook
const deleteWebhook = async (req, res) => {
    try {
        const { id, webhookId } = req.params;
        const userId = req.user._id;

        // Verify user is owner/dev
        const project = await Project.findOne({
            _id: id,
            $or: [
                { owner: userId },
                { teamMembers: { $elemMatch: { user: userId, role: { $in: ['owner', 'dev'] } } } }
            ]
        });

        if (!project) {
            return res.status(404).json({ error: 'Project not found or unauthorized' });
        }

        const result = await Webhook.findOneAndDelete({ _id: webhookId, project: id });
        if (!result) {
            return res.status(404).json({ error: 'Webhook not found' });
        }

        return res.json({ message: 'Webhook deleted successfully' });
    } catch (err) {
        console.error('[sniplog] deleteWebhook error', err);
        return res.status(500).json({ error: 'internal' });
    }
};

// Trigger webhooks for a project event (internal utility)
const triggerWebhooks = async (projectKey, event, payload) => {
    try {
        // Find project by API key
        const project = await Project.findOne({ apiKey: projectKey });
        if (!project) return;

        // Find active webhooks subscribed to this event
        const webhooks = await Webhook.find({
            project: project._id,
            active: true,
            events: event
        });

        for (const webhook of webhooks) {
            sendWebhookPayload(webhook, event, payload);
        }
    } catch (err) {
        console.error('[sniplog] triggerWebhooks error', err);
    }
};

// Send payload to webhook URL
const sendWebhookPayload = async (webhook, event, payload) => {
    try {
        const url = new URL(webhook.url);
        const isHttps = url.protocol === 'https:';
        const client = isHttps ? https : http;

        const body = JSON.stringify({
            event,
            timestamp: new Date().toISOString(),
            data: payload
        });

        // Create signature for verification
        const signature = crypto
            .createHmac('sha256', webhook.secret)
            .update(body)
            .digest('hex');

        const options = {
            hostname: url.hostname,
            port: url.port || (isHttps ? 443 : 80),
            path: url.pathname + url.search,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(body),
                'X-SnipLog-Event': event,
                'X-SnipLog-Signature': `sha256=${signature}`,
                'User-Agent': 'SnipLog-Webhook/1.0'
            }
        };

        const req = client.request(options, (res) => {
            res.on('data', () => { });
            res.on('end', async () => {
                try {
                    webhook.lastTriggeredAt = new Date();
                    webhook.lastStatus = res.statusCode;

                    if (res.statusCode >= 400) {
                        webhook.failureCount += 1;
                        console.warn(`[sniplog] Webhook ${webhook._id} failed with status ${res.statusCode}`);
                    } else {
                        webhook.failureCount = 0;
                    }

                    await webhook.save();
                } catch (e) {
                    // Ignore save errors
                }
            });
        });

        req.on('error', async (err) => {
            console.warn('[sniplog] Webhook request error:', err.message);
            try {
                webhook.failureCount += 1;
                webhook.lastTriggeredAt = new Date();
                await webhook.save();
            } catch (e) {
                // Ignore save errors
            }
        });

        req.write(body);
        req.end();
    } catch (err) {
        console.error('[sniplog] sendWebhookPayload error', err);
    }
};

module.exports = {
    getWebhooks,
    createWebhook,
    updateWebhook,
    deleteWebhook,
    triggerWebhooks
};
