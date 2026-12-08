const cors = require('cors');

const corsMiddleware = cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);

    const frontendOrigin = process.env.FRONTEND_URL?.trim().replace(/\/+$/, '');
    const isLocalDevelopment = process.env.NODE_ENV !== 'production'
      && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);

    callback(null, origin === frontendOrigin || isLocalDevelopment);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
});

module.exports = corsMiddleware;
