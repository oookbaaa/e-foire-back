const { executeQuery } = require('../../config/database');
const bcrypt = require('bcrypt');

// Create a new user
const createUser = async (userData) => {
  const {
    username,
    email,
    password,
    is_superadmin,
    is_active,
  } = userData;

  try {
    // Validate status value
    if (!['active', 'inactive'].includes(is_active)) {
      throw new Error(
          'Invalid status value. Must be one of: active or inactive'
      );
    }

    const query = `
    INSERT INTO users (username, email, password_hash, is_superadmin, is_active, created_at, updated_at)
    VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    RETURNING id, username, email, is_superadmin, is_active, created_at, updated_at
  `;

    const hashedPassword = await bcrypt.hash(password.toString(), 10);
    const params = [username, email, hashedPassword, is_superadmin, is_active];

    const result = await executeQuery(query, params);
    return result[0];
  }catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
};

// Find user by email
const findUserByEmail = async (email) => {
  const query = 'SELECT * FROM users WHERE email = $1';
  const result = await executeQuery(query, [email]);
  return result.length > 0 ? result[0] : null;
};

// Find user by username
const findUserByUsername = async (username) => {
  const query = 'SELECT * FROM users WHERE username = $1';
  const result = await executeQuery(query, [username]);
  return result.length > 0 ? result[0] : null;
};

// Find user by ID
const findUserById = async (id) => {
  try {
    const query =
      'SELECT id, username, email, is_superadmin, is_active, is_archived, password_hash, created_at, updated_at FROM users WHERE id = $1';
    const result = await executeQuery(query, [id]);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error('Error fetching user:', error);
    throw error;
  }
};

// Update user
const updateUser = async (id, updateData) => {
  const { username, email, is_superadmin, is_active } = updateData;

  let query = 'UPDATE users SET updated_at = CURRENT_TIMESTAMP';
  const params = [];
  const updateFields = [];

  if (username) {
    params.push(username);
    updateFields.push(`username = $${params.length}`);
  }

  if (email) {
    params.push(email);
    updateFields.push(`email = $${params.length}`);
  }

  if (is_superadmin !== undefined) {
    params.push(is_superadmin);
    updateFields.push(`is_superadmin = $${params.length}`);
  }

  if (is_active !== undefined) {
    params.push(is_active);
    updateFields.push(`is_active = $${params.length}`);
  }

  if (updateFields.length === 0) {
    return null;
  }

  query += ', ' + updateFields.join(', ');
  params.push(id);
  query += ` WHERE id = $${params.length} RETURNING id, username, email, is_superadmin, is_active, is_archived, created_at, updated_at`;

  const result = await executeQuery(query, params);
  return result.length > 0 ? result[0] : null;
};

// Get all users with optional filters
const getAllUsers = async (filters = {}) => {
  let query = `
    SELECT id, username, email, is_superadmin, is_active, created_at, updated_at 
    FROM users
  `;
  const params = [];
  const conditions = [];

  if (filters.is_active) {
    // Validate status value
    if (!['active', 'inactive', 'archived'].includes(filters.is_active)) {
      throw new Error(
        'Invalid status value. Must be one of: active, inactive, archived'
      );
    }
    params.push(filters.is_active);
    conditions.push(`is_active = $${params.length}`);
  }

  if (filters.is_superadmin !== undefined) {
    params.push(filters.is_superadmin);
    conditions.push(`is_superadmin = $${params.length}`);
  }

  if (conditions.length > 0) {
    query += ' WHERE ' + conditions.join(' AND ');
  }

  query += ' ORDER BY created_at DESC';
  const result = await executeQuery(query, params);
  return result;
};

// Delete user
const deleteUser = async (id) => {
  const query = 'DELETE FROM users WHERE id = $1 RETURNING id';
  const result = await executeQuery(query, [id]);
  return result.length > 0 ? { id: result[0].id } : null;
};

// Compare password
const comparePassword = async (plainPassword, hashedPassword) => {
  return bcrypt.compare(plainPassword.toString(), hashedPassword.toString());
};

// Update password
const updatePassword = async (id, newPassword) => {
  try {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const query = `
    UPDATE users 
    SET password_hash = $1, updated_at = CURRENT_TIMESTAMP 
    WHERE id = $2
    RETURNING id
  `;
    const result = await executeQuery(query, [hashedPassword, id]);
    return result.length > 0 ? { id: result[0].id } : null;
  } catch (error) {
    console.error('Error updating password:', error);
    throw error;
  }
};

// inactivate user
const inactivateUser = async (id) => {
  const query = 'UPDATE users SET is_active = $1 WHERE id = $2';
  await executeQuery(query, ['inactive', id]);
};

// activate user
const activateUser = async (id) => {
  const query = 'UPDATE users SET is_active = $1 WHERE id = $2';
  await executeQuery(query, ['active', id]);
};

// Archive user
const archiveUser = async (id) => {
  try {
    const query = 'UPDATE users SET is_archived = $1 WHERE id = $2 RETURNING id, username, email, is_superadmin, is_active, is_archived, created_at, updated_at';
    const result = await executeQuery(query, [true, id]);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error('Error archiving user:', error);
    throw error;
  }
};

// Unarchive user
const unarchiveUser = async (id) => {
  try {
    const query = 'UPDATE users SET is_archived = $1 WHERE id = $2 RETURNING id, username, email, is_superadmin, is_active, is_archived, created_at, updated_at';
    const result = await executeQuery(query, [false, id]);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error('Error unarchiving user:', error);
    throw error;
  }
};



// is user active
const isUserActive = async (id) => {
  const query = 'SELECT is_active FROM users WHERE id = $1';
  const result = await executeQuery(query, [id]);
  return result.length > 0 ? result[0].is_active : 'active';
};

// Get user roles
const getUserRoles = async (userId) => {
  const query = `
    SELECT r.id, r.name, r.description
    FROM users u
    JOIN user_roles ur ON u.id = ur.user_id
    JOIN roles r ON ur.role_id = r.id
    WHERE u.id = $1
  `;

  return executeQuery(query, [userId]);
};

// Get user permissions
const getUserPermissions = async (userId) => {
  const query = `
    SELECT DISTINCT p.name
    FROM users u
    JOIN user_roles ur ON u.id = ur.user_id
    JOIN role_permissions rp ON ur.role_id = rp.role_id
    JOIN permissions p ON rp.permission_id = p.id
    WHERE u.id = $1
  `;

  const result = await executeQuery(query, [userId]);
  return result.map((row) => row.name);
};

// Assign role to user
const assignRoleToUser = async (userId, roleId) => {
  const query = `
    INSERT INTO user_roles (user_id, role_id)
    VALUES ($1, $2)
    ON CONFLICT (user_id, role_id) DO NOTHING
    RETURNING user_id, role_id
  `;

  const result = await executeQuery(query, [userId, roleId]);
  return result.length > 0 ? result[0] : null;
};

// Remove role from user
const removeRoleFromUser = async (userId, roleId) => {
  const query = `
    DELETE FROM user_roles
    WHERE user_id = $1 AND role_id = $2
    RETURNING user_id
  `;

  const result = await executeQuery(query, [userId, roleId]);
  return result.length > 0 ? { userId: result[0].user_id } : null;
};

// Check if user has specific permission
const userHasPermission = async (userId, permissionName) => {
  const query = `
    SELECT COUNT(*) > 0 as has_permission
    FROM users u
    JOIN user_roles ur ON u.id = ur.user_id
    JOIN role_permissions rp ON ur.role_id = rp.role_id
    JOIN permissions p ON rp.permission_id = p.id
    WHERE u.id = $1 AND p.name = $2
  `;

  const result = await executeQuery(query, [userId, permissionName]);
  return result[0].has_permission;
};

// Get users by role
const getUsersByRole = async (roleName) => {
  const query = `
    SELECT u.id, u.username, u.email, u.is_superadmin, u.is_active
    FROM users u
    JOIN user_roles ur ON u.id = ur.user_id
    JOIN roles r ON ur.role_id = r.id
    WHERE r.name = $1
  `;

  return executeQuery(query, [roleName]);
};

// Get role by name
const getRoleByName = async (roleName) => {
  const query = 'SELECT id FROM roles WHERE name = $1';
  const result = await executeQuery(query, [roleName]);
  return result.length > 0 ? result[0] : null;
};

// Update user status
const updateUserStatus = async (userId, status) => {
  if (!['active', 'inactive'].includes(status)) {
    throw new Error('Invalid status value');
  }

  const query = `
    UPDATE users 
    SET is_active = $1, updated_at = CURRENT_TIMESTAMP 
    WHERE id = $2
    RETURNING id, username, email, is_superadmin, is_active, created_at, updated_at, is_archived
  `;
  const result = await executeQuery(query, [status, userId]);
  return result.length > 0 ? result[0] : null;
};

const filterUsers = async (filters) => {
  try {
    let query = `SELECT id, username, email, is_superadmin, is_active, is_archived, created_at, updated_at FROM users`;
    const params = [];
    const conditions = [];

    // Filtrer par username
    if (filters.username) {
      params.push(`%${filters.username}%`);
      conditions.push(`username ILIKE $${params.length}`);
    }

    // Filtrer par email
    if (filters.email) {
      params.push(`%${filters.email}%`);
      conditions.push(`email ILIKE $${params.length}`);
    }

    // Filtrer par is_superadmin (true/false/all)
    if (filters.is_superadmin !== 'all') {
      params.push(filters.is_superadmin);
      conditions.push(`is_superadmin = $${params.length}`);
    }

    // Filtrer par is_active (true/false/all)
    if (filters.is_active !== 'all') {
      params.push(filters.is_active);
      conditions.push(`is_active = $${params.length}`);
    }

    // Filtrer par is_archived (true/false/all)
    if (filters.is_archived !== 'all') {
      params.push(filters.is_archived);
      conditions.push(`is_archived = $${params.length}`);
    }

    // Filtrer par created_at_min (date)
    if (filters.created_at_min) {
      params.push(filters.created_at_min);
      conditions.push(`created_at >= $${params.length}`);
    }

    // Filtrer par created_at_max (date)
    if (filters.created_at_max) {
      params.push(filters.created_at_max);
      conditions.push(`created_at <= $${params.length}`);
    }

    // Filtrer par updated_at_min (date)
    if (filters.updated_at_min) {
      params.push(filters.updated_at_min);
      conditions.push(`updated_at >= $${params.length}`);
    }

    // Filtrer par updated_at_max (date)
    if (filters.updated_at_max) {
      params.push(filters.updated_at_max);
      conditions.push(`updated_at <= $${params.length}`);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY created_at DESC';

    // Exécuter la requête
    const result = await executeQuery(query, params);
    return result;
  } catch (error) {
    console.error('Error filtering users:', error);
    throw error;
  }
};
module.exports = {
  createUser,
  findUserByEmail,
  findUserByUsername,
  findUserById,
  updateUser,
  getAllUsers,
  deleteUser,
  comparePassword,
  updatePassword,
  inactivateUser,
  getUserRoles,
  getUserPermissions,
  assignRoleToUser,
  removeRoleFromUser,
  userHasPermission,
  getUsersByRole,
  getRoleByName,
  isUserActive,
  activateUser,
  updateUserStatus,
  archiveUser,
  unarchiveUser,
  filterUsers
};
