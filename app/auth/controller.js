const authModel = require('./model');
const providerModel = require('../providers/model');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');

// JWT secret key - should be in environment variables
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Stockage temporaire des tokens invalidés (dans un environnement de production, utilisez Redis ou une base de données)
const invalidatedTokens = new Set();

// Sign up new user
const signup = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { username, email, password } = req.body;

    // Check if user already exists
    const existingEmail = await authModel.findUserByEmail(email);
    if (existingEmail) {
      return res.status(400).json({ message: 'Email already in use' });
    }

    const existingUsername = await authModel.findUserByUsername(username);
    if (existingUsername) {
      return res.status(400).json({ message: 'Username already in use' });
    }

    // Create new user
    const user = await authModel.createUser({
      username,
      email,
      password,
    });

    // Ensure the user has the default role (in case the trigger failed)
    const userRole = await authModel.getRoleByName('user');

    if (userRole) {
      await authModel.assignRoleToUser(user.id, userRole.id);
    }

    // Now fetch the roles and permissions
    const roles = await authModel.getUserRoles(user.id);
    const permissions = await authModel.getUserPermissions(user.id);

    // Generate JWT token
    const token = jwt.sign(
      {
        userId: user.id,
        isSuperAdmin: user.is_superadmin,
        roles: roles.map((role) => role.name),
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        is_superadmin: user.is_superadmin,
        is_active: user.is_active,
      },
      roles,
      permissions,
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Login user
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check if user exists
    const user = await authModel.findUserByEmail(email);
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Verify password
    const isMatch = await authModel.comparePassword(
      password,
      user.password_hash
    );
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check if user is active
    const isActive = await authModel.isUserActive(user.id);
    if (!isActive) {
      return res.status(400).json({ message: 'User is not active' });
    }

    // Get roles and permissions
    const roles = await authModel.getUserRoles(user.id);
    const permissions = await authModel.getUserPermissions(user.id);

    // Generate JWT token
    const token = jwt.sign(
      {
        userId: user.id,
        isSuperAdmin: user.is_superadmin,
        roles: roles.map((role) => role.name),
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        is_superadmin: user.is_superadmin,
        is_active: user.is_active,
      },
      roles,
      permissions,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Logout user
const logout = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (token) {
      invalidatedTokens.add(token);
    }

    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Check if token is invalidated
const isTokenInvalidated = (token) => {
  return invalidatedTokens.has(token);
};

// Provider login
const providerLogin = async (req, res) => {
  try {
    const { identifier, password } = req.body;
    const identifierType = req.identifierType || 'email'; // Default to email if not set

    let provider = null;

    // Find provider based on identifier type
    if (identifierType === 'email') {
      provider = await providerModel.findProviderByEmail(identifier);
    } else if (identifierType === 'phone') {
      provider = await providerModel.findProviderByPhone(identifier);
    } else if (identifierType === 'company_name') {
      provider = await providerModel.findProviderByCompanyName(identifier);
    }

    // Provider not found
    if (!provider) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    // Get provider password hash
    const passwordHash = await providerModel.getProviderPassword(provider.id);

    // Password not set
    if (!passwordHash) {
      return res
        .status(400)
        .json({
          message: 'Provider account not fully set up. Please contact support.',
        });
    }

    // Verify password
    const isMatch = await providerModel.compareProviderPassword(
      password,
      passwordHash
    );
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check if provider is active
    const isActive = await providerModel.isProviderActive(provider.id);
    if (!isActive) {
      return res
        .status(400)
        .json({ message: 'Provider account is not active' });
    }

    // Get provider category
    const providerWithCategory = await providerModel.getProviderById(
      provider.id
    );

    // Generate JWT token
    const token = jwt.sign(
      {
        providerId: provider.id,
        providerName: provider.company_name,
        providerEmail: provider.email,
        providerPhone: provider.phone,
        
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      provider: {
        id: provider.id,
        name: provider.name,
        phone: provider.phone,
        company_name: provider.company_name,
        email: provider.email,
        address: provider.address,
        city: provider.city,
        status: provider.status,
        category: providerWithCategory.category,

      },
    });
  } catch (error) {
    console.error('Provider login error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  signup,
  login,
  logout,
  isTokenInvalidated,
  providerLogin,
};
