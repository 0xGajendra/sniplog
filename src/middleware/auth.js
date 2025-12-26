const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Project = require('../models/Project');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

/**
 * SDK Authentication - validates project API keys
 */
const authenticateSDK = async (req, res, next) => {
  try {
    const auth = req.header('authorization') || '';
    
    if (!auth.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'missing or invalid authorization' });
    }
    
    const token = auth.slice('Bearer '.length).trim();
    
    // Check if project exists with this API key
    const project = await Project.findOne({ apiKey: token });
    
    if (!project) {
      console.warn(`[sniplog] Rejected SDK request with invalid key: ${token}`);
      return res.status(403).json({ error: 'invalid project key' });
    }
    
    req.projectKey = token;
    req.project = project;
    next();
  } catch (error) {
    console.error('[sniplog] SDK auth error:', error);
    return res.status(500).json({ error: 'Internal auth error' });
  }
};

/**
 * User Authentication - validates JWT tokens for dashboard users
 */
const authenticateUser = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({ error: 'Access token required' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Find user by ID from token
    const user = await User.findById(decoded.userId);
    
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired' });
    }
    console.error('[sniplog] Auth middleware error:', error);
    return res.status(500).json({ error: 'Authentication failed' });
  }
};

/**
 * Optional auth - attaches user if token present, but doesn't require it
 */
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      const decoded = jwt.verify(token, JWT_SECRET);
      const user = await User.findById(decoded.userId);
      if (user) {
        req.user = user;
      }
    }
    next();
  } catch (error) {
    // Token invalid/expired, continue without user
    next();
  }
};

/**
 * Generate JWT token for a user
 */
const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
};

// Legacy alias for backward compatibility
const authenticateAPI = authenticateUser;

module.exports = { 
  authenticateSDK, 
  authenticateAPI,
  authenticateUser,
  optionalAuth,
  generateToken,
  JWT_SECRET
};
