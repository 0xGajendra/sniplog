const express = require('express');
const router = express.Router();
const { googleAuth, getMe, logout } = require('../controllers/authController');
const { authenticateUser } = require('../middleware/auth');

// Public routes
router.post('/auth/google', googleAuth);

// Protected routes
router.get('/auth/me', authenticateUser, getMe);
router.post('/auth/logout', authenticateUser, logout);

module.exports = router;
