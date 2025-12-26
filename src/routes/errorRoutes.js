const express = require('express');
const router = express.Router();
const { authenticateSDK, authenticateUser } = require('../middleware/auth');
const {
  captureError,
  getErrors,
  getErrorById,
  updateErrorStatus,
  getErrorStats
} = require('../controllers/errorController');

// SDK endpoint - requires Bearer token
router.post('/errors', authenticateSDK, captureError);

// Dashboard API endpoints
router.get('/errors', authenticateUser, getErrors);
router.get('/errors/stats', authenticateUser, getErrorStats);
router.get('/errors/:id', authenticateUser, getErrorById);
router.patch('/errors/:id', authenticateUser, updateErrorStatus);

module.exports = router;
