const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const { generateToken } = require('../middleware/auth');

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;

// Initialize Google OAuth client
const googleClient = new OAuth2Client(GOOGLE_CLIENT_ID);

/**
 * POST /api/auth/google
 * Exchange Google credential token for JWT
 */
const googleAuth = async (req, res) => {
  try {
    const { credential } = req.body;

    if (!credential) {
      return res.status(400).json({ error: 'Google credential is required' });
    }

    // Verify the Google token
    let payload;
    try {
      const ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: GOOGLE_CLIENT_ID,
      });
      payload = ticket.getPayload();
    } catch (error) {
      console.error('[sniplog] Google token verification failed:', error);
      return res.status(401).json({ error: 'Invalid Google token' });
    }

    const { sub: googleId, email, name, picture } = payload;

    // Find existing user or create new one
    let user = await User.findOne({ googleId });

    if (!user) {
      // Create new user
      user = new User({
        email,
        name,
        googleId,
        avatar: picture,
      });
      await user.save();
      console.log('[sniplog] New user created:', email);
    } else {
      // Update user info if changed
      let needsUpdate = false;
      if (user.name !== name) {
        user.name = name;
        needsUpdate = true;
      }
      if (user.avatar !== picture) {
        user.avatar = picture;
        needsUpdate = true;
      }
      if (needsUpdate) {
        await user.save();
      }
    }

    // Generate JWT token
    const token = generateToken(user._id);

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    console.error('[sniplog] Google auth error:', error);
    res.status(500).json({ error: 'Authentication failed' });
  }
};

/**
 * GET /api/auth/me
 * Get current authenticated user
 */
const getMe = async (req, res) => {
  try {
    res.json({
      success: true,
      user: {
        id: req.user._id,
        email: req.user.email,
        name: req.user.name,
        avatar: req.user.avatar,
        createdAt: req.user.createdAt,
      },
    });
  } catch (error) {
    console.error('[sniplog] Get me error:', error);
    res.status(500).json({ error: 'Failed to get user info' });
  }
};

/**
 * POST /api/auth/logout
 * Logout - client should remove the token
 */
const logout = async (req, res) => {
  // JWT is stateless, so logout is handled client-side
  // This endpoint exists for API completeness and future features
  res.json({ success: true, message: 'Logged out successfully' });
};

module.exports = {
  googleAuth,
  getMe,
  logout,
};
