const express = require('express');
const router = express.Router();
const {
    getWebhooks,
    createWebhook,
    updateWebhook,
    deleteWebhook
} = require('../controllers/webhookController');

const { authenticateUser } = require('../middleware/auth');

// Webhook CRUD routes - all require authentication
router.get('/projects/:id/webhooks', authenticateUser, getWebhooks);
router.post('/projects/:id/webhooks', authenticateUser, createWebhook);
router.put('/projects/:id/webhooks/:webhookId', authenticateUser, updateWebhook);
router.delete('/projects/:id/webhooks/:webhookId', authenticateUser, deleteWebhook);

module.exports = router;
