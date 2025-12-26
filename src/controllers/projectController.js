const Project = require('../models/Project');
const User = require('../models/User');
const Invitation = require('../models/Invitation');
const { sendEmailNotification } = require('../utils/email');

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

// Create invitation and send email
const createInvitation = async (req, res) => {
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
    }).populate('owner', 'name email');

    if (!project) {
      return res.status(404).json({ error: 'Project not found or unauthorized' });
    }

    // Check if user is already a member
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      const isMember = project.teamMembers.some(m => m.user.toString() === existingUser._id.toString());
      if (isMember) {
        return res.status(400).json({ error: 'User is already a member of this project' });
      }
    }

    // Check for existing pending invitation
    const existingInvite = await Invitation.findOne({
      project: id,
      email,
      status: 'pending',
      expiresAt: { $gt: new Date() }
    });

    if (existingInvite) {
      return res.status(400).json({ error: 'An invitation for this email is already pending' });
    }

    // Generate invite token and expiration (7 days)
    const token = Invitation.generateToken();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const invitation = new Invitation({
      project: id,
      email,
      token,
      role,
      invitedBy: userId,
      expiresAt
    });

    await invitation.save();

    // Send invitation email
    const inviteUrl = `${process.env.FRONTEND_URL}/invite/${token}`;
    const inviterName = req.user.name || req.user.email;

    const emailHtml = `
      <h2>You're Invited to Join a Project!</h2>
      <p><strong>${inviterName}</strong> has invited you to join <strong>${project.name}</strong> on SnipLog.</p>
      <p>Role: <strong>${role === 'dev' ? 'Developer' : 'Viewer'}</strong></p>
      <br>
      <p><a href="${inviteUrl}" style="background: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block;">Accept Invitation</a></p>
      <br>
      <p>Or copy this link: ${inviteUrl}</p>
      <p><small>This invitation expires in 7 days.</small></p>
    `;

    sendEmailNotification(email, `You're invited to join ${project.name} on SnipLog`, emailHtml);

    return res.status(201).json({
      invitation: {
        id: invitation._id,
        email: invitation.email,
        role: invitation.role,
        expiresAt: invitation.expiresAt,
        status: invitation.status
      },
      inviteUrl
    });
  } catch (err) {
    console.error('[sniplog] createInvitation error', err);
    return res.status(500).json({ error: 'internal' });
  }
};

// Get invitation details by token (public endpoint for accept page)
const getInvitation = async (req, res) => {
  try {
    const { token } = req.params;

    const invitation = await Invitation.findOne({ token })
      .populate({
        path: 'project',
        select: 'name description'
      })
      .populate('invitedBy', 'name email');

    if (!invitation) {
      return res.status(404).json({ error: 'Invitation not found' });
    }

    if (!invitation.isValid()) {
      return res.status(400).json({
        error: invitation.status === 'accepted'
          ? 'This invitation has already been accepted'
          : 'This invitation has expired'
      });
    }

    return res.json({
      email: invitation.email,
      role: invitation.role,
      project: invitation.project,
      invitedBy: invitation.invitedBy,
      expiresAt: invitation.expiresAt
    });
  } catch (err) {
    console.error('[sniplog] getInvitation error', err);
    return res.status(500).json({ error: 'internal' });
  }
};

// Accept invitation and add user to project
const acceptInvitation = async (req, res) => {
  try {
    const { token } = req.params;
    const userId = req.user._id;
    const userEmail = req.user.email;

    const invitation = await Invitation.findOne({ token });

    if (!invitation) {
      return res.status(404).json({ error: 'Invitation not found' });
    }

    if (!invitation.isValid()) {
      return res.status(400).json({
        error: invitation.status === 'accepted'
          ? 'This invitation has already been accepted'
          : 'This invitation has expired'
      });
    }

    // Check if email matches (case-insensitive)
    if (invitation.email.toLowerCase() !== userEmail.toLowerCase()) {
      return res.status(403).json({
        error: `This invitation was sent to ${invitation.email}. Please sign in with that email address.`
      });
    }

    // Add user to project
    const project = await Project.findById(invitation.project);
    if (!project) {
      return res.status(404).json({ error: 'Project no longer exists' });
    }

    // Check if already a member
    const isMember = project.teamMembers.some(m => m.user.toString() === userId.toString());
    if (isMember) {
      // Mark invitation as accepted anyway
      invitation.status = 'accepted';
      invitation.acceptedAt = new Date();
      await invitation.save();
      return res.json({ message: 'You are already a member of this project', projectId: project._id });
    }

    // Add to team
    project.teamMembers.push({
      user: userId,
      role: invitation.role,
      addedAt: new Date()
    });
    await project.save();

    // Mark invitation as accepted
    invitation.status = 'accepted';
    invitation.acceptedAt = new Date();
    await invitation.save();

    return res.json({
      message: 'Successfully joined the project',
      projectId: project._id,
      projectName: project.name
    });
  } catch (err) {
    console.error('[sniplog] acceptInvitation error', err);
    return res.status(500).json({ error: 'internal' });
  }
};

// Get pending invitations for a project
const getProjectInvitations = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    // Check if user has access to project
    const project = await Project.findOne({
      _id: id,
      $or: [
        { owner: userId },
        { 'teamMembers.user': userId }
      ]
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found or unauthorized' });
    }

    const invitations = await Invitation.find({
      project: id,
      status: 'pending',
      expiresAt: { $gt: new Date() }
    }).populate('invitedBy', 'name email').sort({ createdAt: -1 });

    return res.json({ invitations });
  } catch (err) {
    console.error('[sniplog] getProjectInvitations error', err);
    return res.status(500).json({ error: 'internal' });
  }
};

module.exports = {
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
};

