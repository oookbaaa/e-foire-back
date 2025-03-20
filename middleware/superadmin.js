const userModel = require('../app/users/model');

const isSuperAdmin = async (req, res, next) => {
  try {
    // Check if user exists and is superadmin
    const user = await userModel.findUserById(req.user.userId);

    if (!user || !user.is_superadmin) {
      return res.status(403).json({
        message: 'Access denied. Superadmin privileges required.',
      });
    }

    next();
  } catch (error) {
    console.error('Error checking superadmin status:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = isSuperAdmin;
