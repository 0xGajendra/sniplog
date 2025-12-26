const cors = require('cors');

const corsMiddleware = cors({
  origin: (origin, callback) => {
    // Allow localhost on any port for development
    const allowedOrigins = [
      'http://localhost:5173',
      'http://localhost:5174',
      'http://localhost:3001',
      'https://sniplog-backend.onrender.com',
      'https://sniplog-frontend.vercel.app',
      'https://sniplog-frontend.vercel.app/'
    ];
    
    // Allow if no origin (like mobile apps or curl)
    if (!origin) return callback(null, true);
    
    if (!origin || allowedOrigins.includes(origin) || origin.startsWith('http://localhost')) {
      callback(null, true);
    } else {
      console.warn(`[sniplog] CORS blocked for origin: ${origin}`);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
});

module.exports = corsMiddleware;
