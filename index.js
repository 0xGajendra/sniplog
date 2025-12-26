const express = require('express');
const bodyParser = require('body-parser');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const https = require('https');
const http = require('http');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const PROJECT_API_KEY = process.env.PROJECT_API_KEY || 'dev-project-key';
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/snipjs';
const DISCORD_WEBHOOK_URL = process.env.DISCORD_WEBHOOK_URL || '';

app.use(bodyParser.json({ limit: '256kb' }));

// Basic rate limiting per project (100 requests per minute)
const limiter = rateLimit({ windowMs: 60 * 1000, max: 100, standardHeaders: true, legacyHeaders: false });
app.use('/api/', limiter);

let ErrorModel = null;
let useInMemory = true;
const inMemoryStore = [];

if (MONGODB_URI) {
  mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => {
      const ErrorSchema = new mongoose.Schema({
        projectKey: String,
        fingerprint: String,
        message: String,
        stack: String,
        url: String,
        line: Number,
        column: Number,
        browser: Object,
        device: String,
        sessionId: String,
        metadata: Object,
        occurrenceCount: { type: Number, default: 1 },
        firstSeen: { type: Date, default: Date.now },
        lastSeen: { type: Date, default: Date.now },
        status: { type: String, default: 'New' }
      });
      ErrorModel = mongoose.model('Error', ErrorSchema);
      useInMemory = false;
      console.log('[sniplog] Connected to MongoDB');
    })
    .catch(err => {
      console.error('[sniplog] MongoDB connection failed, falling back to in-memory store', err.message || err);
    });
}

function computeFingerprint(payload) {
  // simple fingerprint based on message + top stack line + url
  const m = payload.message || '';
  const s = (payload.stack || '').split('\n')[0] || '';
  const u = payload.url || '';
  return Buffer.from([m, s, u].join('||')).toString('base64');
}

function sendToDiscord(payload) {
  if (!DISCORD_WEBHOOK_URL) return;

  try {
    const url = new URL(DISCORD_WEBHOOK_URL);
    const isHttps = url.protocol === 'https:';
    const client = isHttps ? https : http;

    // Format Discord message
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
    
    // Discord 2000 char limit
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
      res.on('data', () => {});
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

app.post('/api/errors', async (req, res) => {
  const auth = req.header('authorization') || '';
  if (!auth.startsWith('Bearer ')) return res.status(401).json({ error: 'missing or invalid authorization' });
  const token = auth.slice('Bearer '.length).trim();
  if (token !== PROJECT_API_KEY) return res.status(403).json({ error: 'invalid project key' });

  const payload = req.body || {};
  payload.receivedAt = new Date();
  payload.fingerprint = computeFingerprint(payload);

  // dedupe within 5 minutes window
  const windowAgo = new Date(Date.now() - 5 * 60 * 1000);

  try {
    if (!useInMemory && ErrorModel) {
      const existing = await ErrorModel.findOne({ projectKey: token, fingerprint: payload.fingerprint, lastSeen: { $gte: windowAgo } });
      if (existing) {
        existing.occurrenceCount += 1;
        existing.lastSeen = new Date();
        await existing.save();
        return res.status(200).json({ status: 'deduped', id: existing._id });
      }
      const doc = new ErrorModel({ projectKey: token, fingerprint: payload.fingerprint, message: payload.message, stack: payload.stack, url: payload.url, line: payload.line, column: payload.column, browser: payload.browser, device: payload.device, sessionId: payload.sessionId, metadata: payload.metadata });
      await doc.save();
      
      // Send to Discord webhook for new errors
      sendToDiscord(payload);
      
      return res.status(201).json({ status: 'created', id: doc._id });
    }

    // In-memory fallback
    const existing = inMemoryStore.find(e => e.projectKey === token && e.fingerprint === payload.fingerprint && e.lastSeen >= windowAgo);
    if (existing) {
      existing.occurrenceCount += 1;
      existing.lastSeen = new Date();
      return res.status(200).json({ status: 'deduped', id: existing.id });
    }
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    inMemoryStore.push({ id, projectKey: token, fingerprint: payload.fingerprint, message: payload.message, stack: payload.stack, url: payload.url, line: payload.line, column: payload.column, browser: payload.browser, device: payload.device, sessionId: payload.sessionId, metadata: payload.metadata, occurrenceCount: 1, firstSeen: new Date(), lastSeen: new Date(), status: 'New' });
    
    // Send to Discord webhook for new errors
    sendToDiscord(payload);
    
    return res.status(201).json({ status: 'created', id });
  } catch (err) {
    console.error('[sniplog] /api/errors error', err);
    return res.status(500).json({ error: 'internal' });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', storage: useInMemory ? 'memory' : 'mongodb' });
});

app.listen(PORT, () => {
  console.log(`[sniplog] backend listening on http://localhost:${PORT}`);
});

// export for tests
module.exports = app;
