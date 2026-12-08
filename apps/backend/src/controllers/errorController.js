const Error = require('../models/Error');
const Project = require('../models/Project');
const User = require('../models/User');
const https = require('https');
const http = require('http');
const { decrypt } = require('../utils/encryption');
const { sendEmailNotification, sendAssignmentEmail } = require('../utils/email');
const { triggerWebhooks } = require('./webhookController');

// In-memory store fallback
const inMemoryStore = [];

function computeFingerprint(payload) {
  const m = payload.message || '';
  const s = (payload.stack || '').split('\n')[0] || '';
  const u = payload.url || '';
  return Buffer.from([m, s, u].join('||')).toString('base64');
}

function sendToDiscord(payload, customWebhookUrl) {
  const DISCORD_WEBHOOK_URL = customWebhookUrl || process.env.DISCORD_WEBHOOK_URL;
  if (!DISCORD_WEBHOOK_URL) return;

  try {
    const url = new URL(DISCORD_WEBHOOK_URL);
    const isHttps = url.protocol === 'https:';
    const client = isHttps ? https : http;

    const emoji = payload.metadata?.type === 'expressError' ? '🚨' : '⚠️';
    const errorType = payload.metadata?.type || 'Error';
    const timestamp = new Date(payload.ts || Date.now()).toLocaleString();

    let message = `${emoji} **${errorType}**: ${payload.message}\n`;
    message += `📅 **Time**: ${timestamp}\n`;
    message += `🔗 **URL**: ${payload.url || 'N/A'}\n`;

    if (payload.metadata?.method) {
      message += `📍 **Method**: ${payload.metadata.method}\n`;
    }

    if (payload.metadata?.hostname) {
      message += `💻 **Host**: ${payload.metadata.hostname}\n`;
    }

    if (payload.metadata?.userId) {
      message += `👤 **User**: ${payload.metadata.userId}\n`;
    }

    if (payload.stack) {
      const stackLines = payload.stack.split('\n').slice(0, 5).join('\n');
      message += `\n\`\`\`\n${stackLines}\n\`\`\``;
    }

    if (message.length > 1900) {
      message = message.substring(0, 1900) + '\n... (truncated)';
    }

    const discordPayload = JSON.stringify({ content: message });

    const options = {
      hostname: url.hostname,
      port: url.port || (isHttps ? 443 : 80),
      path: url.pathname + url.search,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(discordPayload)
      }
    };

    const req = client.request(options, (res) => {
      res.on('data', () => { });
      res.on('end', () => {
        if (res.statusCode >= 400) {
          console.warn(`[sniplog] Discord webhook failed with status ${res.statusCode}`);
        }
      });
    });

    req.on('error', (err) => {
      console.warn('[sniplog] Failed to send to Discord:', err.message);
    });

    req.write(discordPayload);
    req.end();
  } catch (err) {
    console.warn('[sniplog] Discord webhook error:', err.message);
  }
}

// SDK endpoint - for capturing errors from SDK
const captureError = async (req, res) => {
  const payload = req.body || {};
  payload.receivedAt = new Date();
  payload.fingerprint = computeFingerprint(payload);
  payload.projectKey = req.projectKey;

  const windowAgo = new Date(Date.now() - 5 * 60 * 1000);

  try {
    const useMongoose = Error.db && Error.db.readyState === 1;

    if (useMongoose) {
      const existing = await Error.findOne({
        projectKey: payload.projectKey,
        fingerprint: payload.fingerprint,
        lastSeen: { $gte: windowAgo }
      });

      if (existing) {
        existing.occurrenceCount += 1;
        existing.lastSeen = new Date();
        await existing.save();
        return res.status(200).json({ status: 'deduped', id: existing._id });
      }

      const doc = new Error({
        projectKey: payload.projectKey,
        fingerprint: payload.fingerprint,
        message: payload.message,
        stack: payload.stack,
        url: payload.url,
        line: payload.line,
        column: payload.column,
        browser: payload.browser,
        device: payload.device,
        sessionId: payload.sessionId,
        metadata: payload.metadata
      });

      await doc.save();

      // Get decrypted settings
      const settings = req.project.getDecryptedSettings ? req.project.getDecryptedSettings() : req.project.settings;

      if (settings?.notificationsEnabled) {
        // Send to Discord
        if (settings.discordWebhook) {
          sendToDiscord(payload, settings.discordWebhook);
        }

        // Send email notifications
        if (settings.emails && settings.emails.length > 0) {
          const emoji = payload.metadata?.type === 'expressError' ? '🚨' : '⚠️';
          const errorType = payload.metadata?.type || 'Error';
          const timestamp = new Date(payload.ts || Date.now()).toLocaleString();

          const subject = `${emoji} SnipLog Alert: ${errorType} in Project ${req.project.name}`;
          const html = `
            <h2>${emoji} New Error Captured</h2>
            <p><strong>Message:</strong> ${payload.message}</p>
            <p><strong>Type:</strong> ${errorType}</p>
            <p><strong>Time:</strong> ${timestamp}</p>
            <p><strong>URL:</strong> ${payload.url || 'N/A'}</p>
            ${payload.metadata?.method ? `<p><strong>Method:</strong> ${payload.metadata.method}</p>` : ''}
            ${payload.metadata?.hostname ? `<p><strong>Host:</strong> ${payload.metadata.hostname}</p>` : ''}
            ${payload.stack ? `<pre style="background: #f4f4f4; padding: 10px; border-radius: 5px;">${payload.stack.split('\n').slice(0, 10).join('\n')}</pre>` : ''}
            <br>
            <p><a href="${process.env.FRONTEND_URL}/project/${req.project._id}/error/${doc._id}" style="background: #4F46E5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">View Error Details</a></p>
          `;

          sendEmailNotification(settings.emails, subject, html);
        }
      }

      // Trigger webhooks for new error
      triggerWebhooks(payload.projectKey, 'error.new', {
        id: doc._id,
        message: doc.message,
        url: doc.url,
        status: doc.status,
        firstSeen: doc.firstSeen
      });

      return res.status(201).json({ status: 'created', id: doc._id });
    }

    // In-memory fallback
    const existing = inMemoryStore.find(
      e => e.projectKey === payload.projectKey &&
        e.fingerprint === payload.fingerprint &&
        e.lastSeen >= windowAgo
    );

    if (existing) {
      existing.occurrenceCount += 1;
      existing.lastSeen = new Date();
      return res.status(200).json({ status: 'deduped', id: existing.id });
    }

    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    inMemoryStore.push({
      id,
      projectKey: payload.projectKey,
      fingerprint: payload.fingerprint,
      message: payload.message,
      stack: payload.stack,
      url: payload.url,
      line: payload.line,
      column: payload.column,
      browser: payload.browser,
      device: payload.device,
      sessionId: payload.sessionId,
      metadata: payload.metadata,
      occurrenceCount: 1,
      firstSeen: new Date(),
      lastSeen: new Date(),
      status: 'New'
    });

    sendToDiscord(payload);
    return res.status(201).json({ status: 'created', id });
  } catch (err) {
    console.error('[sniplog] /api/errors error', err);
    return res.status(500).json({ error: 'internal' });
  }
};

// Helper to verify project access for a user
const verifyProjectAccess = async (user, projectKey) => {
  if (!projectKey) return false;
  const project = await Project.findOne({
    apiKey: projectKey,
    $or: [
      { owner: user._id },
      { 'teamMembers.user': user._id }
    ]
  });
  return !!project;
};

// Dashboard endpoints - for fetching and managing errors
const getErrors = async (req, res) => {
  try {
    const {
      projectKey,
      status,
      limit = 50,
      page = 1,
      sortBy = 'lastSeen',
      order = 'desc'
    } = req.query;

    if (!projectKey) {
      return res.status(400).json({ error: 'projectKey is required' });
    }

    // Verify user has access to this project
    const hasAccess = await verifyProjectAccess(req.user, projectKey);
    if (!hasAccess) {
      return res.status(403).json({ error: 'Unauthorized access to this project' });
    }

    const useMongoose = Error.db && Error.db.readyState === 1;

    if (useMongoose) {
      const query = { projectKey };
      if (status) query.status = status;

      const skip = (page - 1) * limit;
      const sortOrder = order === 'desc' ? -1 : 1;

      const errors = await Error.find(query)
        .sort({ [sortBy]: sortOrder })
        .limit(parseInt(limit))
        .skip(skip);

      const total = await Error.countDocuments(query);

      return res.json({
        errors,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / limit)
        }
      });
    }

    // (In-memory fallback removed for brevity as we use MongoDB)
    return res.status(503).json({ error: 'Database not available' });
  } catch (err) {
    console.error('[sniplog] getErrors error', err);
    return res.status(500).json({ error: 'internal' });
  }
};

const getErrorById = async (req, res) => {
  try {
    const { id } = req.params;
    const useMongoose = Error.db && Error.db.readyState === 1;

    if (useMongoose) {
      const error = await Error.findById(id);
      if (!error) {
        return res.status(404).json({ error: 'Error not found' });
      }
      return res.json(error);
    }

    const error = inMemoryStore.find(e => e.id === id);
    if (!error) {
      return res.status(404).json({ error: 'Error not found' });
    }
    return res.json(error);
  } catch (err) {
    console.error('[sniplog] getErrorById error', err);
    return res.status(500).json({ error: 'internal' });
  }
};

const updateErrorStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, assignedTo } = req.body;

    const useMongoose = Error.db && Error.db.readyState === 1;

    if (useMongoose) {
      const error = await Error.findById(id);
      if (!error) {
        return res.status(404).json({ error: 'Error not found' });
      }

      // Verify user has access to this project
      const hasAccess = await verifyProjectAccess(req.user, error.projectKey);
      if (!hasAccess) {
        return res.status(403).json({ error: 'Unauthorized access to this error' });
      }

      const previousAssignee = error.assignedTo;

      if (status) error.status = status;
      if (assignedTo !== undefined) error.assignedTo = assignedTo;

      await error.save();

      // Send email notification if assignment changed
      if (assignedTo && assignedTo !== previousAssignee?.toString()) {
        try {
          const assignee = await User.findById(assignedTo);
          const project = await Project.findOne({ apiKey: error.projectKey });
          if (assignee && project) {
            const assignerName = req.user.name || req.user.email;
            sendAssignmentEmail(
              assignee.email,
              assignerName,
              error.message,
              project.name,
              error._id
            );
          }
        } catch (emailErr) {
          console.warn('[sniplog] Failed to send assignment email:', emailErr.message);
        }
      }

      return res.json(error);
    }

    const error = inMemoryStore.find(e => e.id === id);
    if (!error) {
      return res.status(404).json({ error: 'Error not found' });
    }

    if (status) error.status = status;
    if (assignedTo !== undefined) error.assignedTo = assignedTo;

    return res.json(error);
  } catch (err) {
    console.error('[sniplog] updateErrorStatus error', err);
    return res.status(500).json({ error: 'internal' });
  }
};

const getErrorStats = async (req, res) => {
  try {
    const { projectKey, days = 7 } = req.query;
    const useMongoose = Error.db && Error.db.readyState === 1;

    const daysAgo = new Date();
    daysAgo.setDate(daysAgo.getDate() - parseInt(days));

    if (useMongoose) {
      const query = { firstSeen: { $gte: daysAgo } };
      if (projectKey) query.projectKey = projectKey;

      const total = await Error.countDocuments(query);
      const byStatus = await Error.aggregate([
        { $match: query },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]);

      const chartData = await Error.aggregate([
        { $match: query },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$firstSeen' } },
            count: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ]);

      return res.json({
        total,
        byStatus: byStatus.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {}),
        chartData: chartData.map(item => ({
          date: item._id,
          count: item.count
        }))
      });
    }

    // In-memory fallback
    let filtered = inMemoryStore.filter(e => new Date(e.firstSeen) >= daysAgo);
    if (projectKey) filtered = filtered.filter(e => e.projectKey === projectKey);

    const byStatus = filtered.reduce((acc, error) => {
      acc[error.status] = (acc[error.status] || 0) + 1;
      return acc;
    }, {});

    const byDate = filtered.reduce((acc, error) => {
      const date = new Date(error.firstSeen).toISOString().split('T')[0];
      acc[date] = (acc[date] || 0) + 1;
      return acc;
    }, {});

    const chartData = Object.entries(byDate)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date));

    return res.json({
      total: filtered.length,
      byStatus,
      chartData
    });
  } catch (err) {
    console.error('[sniplog] getErrorStats error', err);
    return res.status(500).json({ error: 'internal' });
  }
};

module.exports = {
  captureError,
  getErrors,
  getErrorById,
  updateErrorStatus,
  getErrorStats
};
