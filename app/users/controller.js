const userModel = require('./model');
const { validationResult } = require('express-validator');


// Create user
const createUser = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { username, email, password, is_superadmin, is_active } = req.body;

        // Check if user username already exists
        const existingUsername = await userModel.findUserByUsername(username);
        if (existingUsername) {
          return res.status(400).json({ message: 'Username déja existant.' });
        }

        // Check if user email already exists
        const existingEmail = await userModel.findUserByEmail(email);
        if (existingEmail) {
            return res.status(400).json({ message: 'Email déja existant.' });
        }



        // Create new user
        const user = await userModel.createUser({ username, email, password, is_superadmin, is_active });
        res.status(201).json({ message: 'User created successfully', data: user });
    } catch (error) {
        console.error('Error creating user:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
}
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
        is_archived: user.is_archived,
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

    const { username, email, is_superadmin, is_active } = req.body;
    const updateData = {};

    // check if user exists
    const existingUsername = await userModel.findUserByUsername(username);
    if (existingUsername && existingUsername.id !== parseInt(req.params.id, 10)) {
      return res.status(400).json({message: "Utilisateur déja existant."});
    }

    const existingEmail = await userModel.findUserByEmail(email);
    if (existingEmail && existingEmail.id !== parseInt(req.params.id, 10)) {
      return res.status(400).json({message: "Email déja existant."});
    }

    if (username) updateData.username = username;
    if (email) updateData.email = email;
    if (is_superadmin !== undefined) updateData.is_superadmin = is_superadmin;
    if(['active', 'inactive'].includes(is_active)) updateData.is_active = is_active

    const user = await userModel.updateUser(req.params.id, updateData);

    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }

    res.status(200).json({
      message: 'Utilisateur mis à jour avec succès',
      data: user
    });
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateUserStatus = async (req, res) => {
  try {
    const userId = req.params.id;
    const status = req.body.status;
    const user = await userModel.updateUserStatus(userId, status);
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }
    res.json({
      message: 'Statut de l\'utilisateur mis à jour avec succès',
      data: user
    });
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

const archiveUser = async (req, res) => {
  try {
    const userId = req.params.id;
    const checkUser = await userModel.findUserById(userId);
    if (!checkUser) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }
    const user = await userModel.archiveUser(userId);
    res.json({
      message: 'Utilisateur archivé avec succès',
      data: user
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const unarchiveUser = async (req, res) => {
  try {
    const userId = req.params.id;
    const checkUser = await userModel.findUserById(userId);

    if (!checkUser) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }
    const user = await userModel.unarchiveUser(userId);
    res.json({
      message: 'Utilisateur desarchivé avec succès',
      data: user
    });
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
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }
    // Verify current password
    const isMatch = await userModel.comparePassword(
      currentPassword,
      user.password_hash
    );
    if (!isMatch) {
      return res.status(400).json({ message: 'Mot de passe actuel incorrect' });
    }

    // Update password
    await userModel.updatePassword(userId, newPassword);

    res.json({
      message: 'Mot de passe mis à jour avec succès',
      data: user});
  } catch (error) {
    console.log(error)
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

const filterUsers = async (req, res) => {
  try {
    const filters = {
      username: req.query.username || null,
      email: req.query.email || null,
      is_superadmin: req.query.is_superadmin || 'all',
      is_active: req.query.is_active || 'all',
      is_archived: req.query.is_archived || 'all',
      created_at_min: req.query.created_at_min || null,
      created_at_max: req.query.created_at_max || null,
      updated_at_min: req.query.updated_at_min || null,
      updated_at_max: req.query.updated_at_max || null,
    };

    const users = await userModel.filterUsers(filters);
    res.json({
      count : users.length,
      data: users
    });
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
  updatePassword,
  assignRole,
  removeRole,
  createUser,
  updateUserStatus,
  archiveUser,
  unarchiveUser,
  filterUsers
};
