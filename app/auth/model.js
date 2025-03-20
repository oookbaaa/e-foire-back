const { executeQuery } = require('../../config/database');
const bcrypt = require('bcrypt');

// Create a new user (for signup)
const createUser = async (userData) => {
  const {
    username,
    email,
    password,
    is_superadmin = false,
    is_active = 'active',
  } = userData;

  // Validate status value
  if (!['active', 'inactive', 'archived'].includes(is_active)) {
    throw new Error(
      'Invalid status value. Must be one of: active, inactive, archived'
    );
  }

  const query = `
    INSERT INTO users (username, email, password_hash, is_superadmin, is_active, created_at, updated_at)
    VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    RETURNING id, username, email, is_superadmin, is_active, created_at, updated_at
  `;

  const hashedPassword = await bcrypt.hash(password, 10);
  const params = [username, email, hashedPassword, is_superadmin, is_active];

  const result = await executeQuery(query, params);
  return result[0];
};

// Find user by email (for login)
const findUserByEmail = async (email) => {
  const query = 'SELECT * FROM users WHERE email = $1';
  const result = await executeQuery(query, [email]);
  return result.length > 0 ? result[0] : null;
};

// Find user by username (for signup validation)
const findUserByUsername = async (username) => {
  const query = 'SELECT * FROM users WHERE username = $1';
  const result = await executeQuery(query, [username]);
  return result.length > 0 ? result[0] : null;
};

// Compare password (for login)
const comparePassword = async (plainPassword, hashedPassword) => {
  return bcrypt.compare(plainPassword, hashedPassword);
};

// Check if user is active (for login)
const isUserActive = async (id) => {
  const query = 'SELECT is_active FROM users WHERE id = $1';
  const result = await executeQuery(query, [id]);
  return result.length > 0 ? result[0].is_active === 'active' : false;
};

// Get user roles (for token generation)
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

// Get user permissions (for token generation)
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

// Get default user role (for signup)
const getRoleByName = async (roleName) => {
  const query = 'SELECT * FROM roles WHERE name = $1';
  const result = await executeQuery(query, [roleName]);
  return result.length > 0 ? result[0] : null;
};

// Assign role to user (for signup)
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

module.exports = {
  createUser,
  findUserByEmail,
  findUserByUsername,
  comparePassword,
  isUserActive,
  getUserRoles,
  getUserPermissions,
  getRoleByName,
  assignRoleToUser,
};
