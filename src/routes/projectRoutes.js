const express = require('express');
const router = express.Router();
const {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  addTeamMember
} = require('../controllers/projectController');

const { authenticateUser } = require('../middleware/auth');

router.get('/projects', authenticateUser, getProjects);
router.get('/projects/:id', authenticateUser, getProjectById);
router.post('/projects', authenticateUser, createProject);
router.put('/projects/:id', authenticateUser, updateProject);
router.delete('/projects/:id', authenticateUser, deleteProject);
router.post('/projects/:id/members', authenticateUser, addTeamMember);

module.exports = router;
