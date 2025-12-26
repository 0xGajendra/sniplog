const express = require('express');
const bodyParser = require('body-parser');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const corsMiddleware = require('./src/middleware/cors');
const { connectDB } = require('./src/config/database');
const errorRoutes = require('./src/routes/errorRoutes');
const projectRoutes = require('./src/routes/projectRoutes');
const authRoutes = require('./src/routes/authRoutes');
const webhookRoutes = require('./src/routes/webhookRoutes');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(corsMiddleware);
app.use(bodyParser.json({ limit: '256kb' }));
app.use((req, res, next) => {
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  next();
});

// Rate limiting
const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false
});
app.use('/api/', limiter);

// Connect to database
connectDB();

// Health check
app.get('/api/health', (req, res) => {
  const Error = require('./src/models/Error');
  const useMongoose = Error.db && Error.db.readyState === 1;
  res.json({
    status: 'ok',
    storage: useMongoose ? 'mongodb' : 'memory',
    timestamp: new Date().toISOString()
  });
});

// Routes
app.use('/api', authRoutes);
app.use('/api', errorRoutes);
app.use('/api', projectRoutes);
app.use('/api', webhookRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('[sniplog] Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`[sniplog] Backend listening on http://localhost:${PORT}`);
  console.log(`[sniplog] Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;
