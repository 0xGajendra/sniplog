const express = require('express');
const router = express.Router();
const {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  addTeamMember,
  createInvitation,
  getInvitation,
  acceptInvitation,
  getProjectInvitations
} = require('../controllers/projectController');

const { authenticateUser } = require('../middleware/auth');

// Project CRUD
router.get('/projects', authenticateUser, getProjects);
router.get('/projects/:id', authenticateUser, getProjectById);
router.post('/projects', authenticateUser, createProject);
router.put('/projects/:id', authenticateUser, updateProject);
router.delete('/projects/:id', authenticateUser, deleteProject);

// Team members
router.post('/projects/:id/members', authenticateUser, addTeamMember);

// Invitations
router.post('/projects/:id/invites', authenticateUser, createInvitation);
router.get('/projects/:id/invites', authenticateUser, getProjectInvitations);
router.get('/invites/:token', getInvitation); // Public - no auth required
router.post('/invites/:token/accept', authenticateUser, acceptInvitation);

module.exports = router;
