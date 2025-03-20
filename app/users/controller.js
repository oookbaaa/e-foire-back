const userModel = require('./model');
const { validationResult } = require('express-validator');

// Get all users
const getAllUsers = async (req, res) => {
  try {
    const filters = {};

    // Handle is_active filter
    if (req.query.is_active) {
      filters.is_active = req.query.is_active;
    }

    // Handle is_superadmin filter
    if (req.query.is_superadmin !== undefined) {
      filters.is_superadmin = req.query.is_superadmin === 'true';
    }

    const users = await userModel.getAllUsers(filters);
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get user by ID
const getUserById = async (req, res) => {
  try {
    const userId = req.params.id;

    // Get user
    const user = await userModel.findUserById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get roles and permissions
    const roles = await userModel.getUserRoles(userId);
    const permissions = await userModel.getUserPermissions(userId);

    res.json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        is_superadmin: user.is_superadmin,
        is_active: user.is_active,
        created_at: user.created_at,
        updated_at: user.updated_at,
      },
      roles,
      permissions,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update user
const updateUser = async (req, res) => {
  try {
    const { username, email, is_superadmin } = req.body;
    const updateData = {};

    if (username) updateData.username = username;
    if (email) updateData.email = email;
    if (is_superadmin !== undefined) updateData.is_superadmin = is_superadmin;

    const user = await userModel.updateUser(req.params.id, updateData);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete user
const deleteUser = async (req, res) => {
  try {
    const result = await userModel.deleteUser(req.params.id);

    if (!result) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Inactivate user
const inactivateUser = async (req, res) => {
  try {
    const userId = req.params.id;
    const user = await userModel.updateUserStatus(userId, 'inactive');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ message: 'User inactivated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Activate user
const activateUser = async (req, res) => {
  try {
    const userId = req.params.id;
    const user = await userModel.updateUserStatus(userId, 'active');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ message: 'User activated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Archive user
const archiveUser = async (req, res) => {
  try {
    const userId = req.params.id;
    const user = await userModel.updateUserStatus(userId, 'archived');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ message: 'User archived successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update password
const updatePassword = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { currentPassword, newPassword } = req.body;
    const userId = req.params.id;

    // Get user
    const user = await userModel.findUserById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Verify current password
    const isMatch = await userModel.comparePassword(
      currentPassword,
      user.password_hash
    );
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    // Update password
    await userModel.updatePassword(userId, newPassword);

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Assign role to user
const assignRole = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { roleId } = req.body;
    const userId = req.params.id;

    const result = await userModel.assignRoleToUser(userId, roleId);
    if (!result) {
      return res.status(404).json({ message: 'User or role not found' });
    }

    res.json({ message: 'Role assigned successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Remove role from user
const removeRole = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { roleId } = req.body;
    const userId = req.params.id;

    const result = await userModel.removeRoleFromUser(userId, roleId);
    if (!result) {
      return res.status(404).json({ message: 'User or role not found' });
    }

    res.json({ message: 'Role removed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  inactivateUser,
  activateUser,
  archiveUser,
  updatePassword,
  assignRole,
  removeRole,
};
