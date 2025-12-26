const Project = require('../models/Project');
const User = require('../models/User');

const getProjects = async (req, res) => {
  try {
    const userId = req.user._id;

    // Find projects where the user is either the owner or a team member
    const projects = await Project.find({
      $or: [
        { owner: userId },
        { 'teamMembers.user': userId }
      ]
    }).sort({ createdAt: -1 });

    const decryptedProjects = projects.map(p => {
      const obj = p.toObject();
      obj.settings = p.getDecryptedSettings();
      return obj;
    });

    return res.json({ projects: decryptedProjects });
  } catch (err) {
    console.error('[sniplog] getProjects error', err);
    return res.status(500).json({ error: 'internal' });
  }
};

const getProjectById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const project = await Project.findOne({
      _id: id,
      $or: [
        { owner: userId },
        { 'teamMembers.user': userId }
      ]
    }).populate('owner', 'name email avatar')
      .populate('teamMembers.user', 'name email avatar');

    if (!project) {
      return res.status(404).json({ error: 'Project not found or access denied' });
    }
    
    // Return decrypted project settings
    const projectObj = project.toObject();
    projectObj.settings = project.getDecryptedSettings();
    
    return res.json(projectObj);
  } catch (err) {
    console.error('[sniplog] getProjectById error', err);
    return res.status(500).json({ error: 'internal' });
  }
};

const createProject = async (req, res) => {
  try {
    const { name, description } = req.body;
    const userId = req.user._id;

    if (!name) {
      return res.status(400).json({ error: 'Project name is required' });
    }

    // Generate API key
    const apiKey = `sk_${Math.random().toString(36).substr(2, 9)}_${Date.now().toString(36)}`;

    const project = new Project({
      name,
      description,
      apiKey,
      owner: userId,
      teamMembers: [
        {
          user: userId,
          role: 'owner',
          addedAt: new Date()
        }
      ],
      settings: { notificationsEnabled: true }
    });

    await project.save();
    return res.status(201).json(project);
  } catch (err) {
    console.error('[sniplog] createProject error', err);
    return res.status(500).json({ error: 'internal' });
  }
};

const updateProject = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, settings } = req.body;
    const userId = req.user._id;

    const project = await Project.findOne({
      _id: id,
      $or: [
        { owner: userId },
        { teamMembers: { $elemMatch: { user: userId, role: { $in: ['owner', 'dev'] } } } }
      ]
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found or unauthorized' });
    }

    if (name) project.name = name;
    if (description !== undefined) project.description = description;
    if (settings) project.settings = { ...project.settings, ...settings };

    await project.save();
    return res.json(project);
  } catch (err) {
    console.error('[sniplog] updateProject error', err);
    return res.status(500).json({ error: 'internal' });
  }
};

const deleteProject = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    // Only owner can delete project
    const project = await Project.findOne({ _id: id, owner: userId });
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found or unauthorized' });
    }

    await Project.findByIdAndDelete(id);
    return res.json({ message: 'Project deleted successfully' });
  } catch (err) {
    console.error('[sniplog] deleteProject error', err);
    return res.status(500).json({ error: 'internal' });
  }
};

const addTeamMember = async (req, res) => {
  try {
    const { id } = req.params;
    const { email, role = 'viewer' } = req.body;
    const userId = req.user._id;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    // Check if current user is owner/dev
    const project = await Project.findOne({
      _id: id,
      $or: [
        { owner: userId },
        { teamMembers: { $elemMatch: { user: userId, role: { $in: ['owner', 'dev'] } } } }
      ]
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found or unauthorized' });
    }

    // Find the user to add
    const userToAdd = await User.findOne({ email });
    if (!userToAdd) {
      return res.status(404).json({ error: 'User with this email not found. They must sign up first.' });
    }

    // Check if already a member
    const isMember = project.teamMembers.some(m => m.user.toString() === userToAdd._id.toString());
    if (isMember) {
      return res.status(400).json({ error: 'User is already a member of this project' });
    }

    project.teamMembers.push({
      user: userToAdd._id,
      role,
      addedAt: new Date()
    });

    await project.save();
    
    // Return populated project
    const updatedProject = await Project.findById(id)
      .populate('owner', 'name email avatar')
      .populate('teamMembers.user', 'name email avatar');

    return res.json(updatedProject);
  } catch (err) {
    console.error('[sniplog] addTeamMember error', err);
    return res.status(500).json({ error: 'internal' });
  }
};

module.exports = {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  addTeamMember
};
