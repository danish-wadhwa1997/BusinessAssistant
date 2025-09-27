const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Authenticate JWT token
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token required'
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Check if user still exists and is active
    const user = await User.findById(decoded.userId);
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'User not found or inactive'
      });
    }

    // Check if password was changed after token was issued
    if (user.changedPasswordAfter(decoded.iat)) {
      return res.status(401).json({
        success: false,
        message: 'Password was changed recently. Please login again.'
      });
    }

    // Add user info to request
    req.user = {
      userId: user._id,
      businessId: user.businessId,
      role: user.role,
      email: user.email
    };

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired'
      });
    }

    console.error('Auth middleware error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Check user permissions
const requirePermission = (permission) => {
  return (req, res, next) => {
    const userRole = req.user.role;
    
    // Define role permissions
    const rolePermissions = {
      owner: [
        'read_cashflow', 'write_cashflow', 'delete_cashflow',
        'read_analytics', 'write_analytics',
        'read_strategies', 'write_strategies', 'delete_strategies',
        'manage_users', 'manage_business',
        'read_chat', 'write_chat', 'delete_chat',
        'voice_commands', 'export_data', 'import_data'
      ],
      manager: [
        'read_cashflow', 'write_cashflow',
        'read_analytics',
        'read_strategies', 'write_strategies',
        'read_chat', 'write_chat',
        'voice_commands', 'export_data'
      ],
      employee: [
        'read_cashflow',
        'read_analytics',
        'read_strategies',
        'read_chat', 'write_chat',
        'voice_commands'
      ]
    };

    const userPermissions = rolePermissions[userRole] || [];
    
    if (!userPermissions.includes(permission)) {
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions'
      });
    }

    next();
  };
};

// Check if user owns the business
const requireBusinessOwnership = async (req, res, next) => {
  try {
    const Business = require('../models/Business');
    const business = await Business.findById(req.user.businessId);
    
    if (!business) {
      return res.status(404).json({
        success: false,
        message: 'Business not found'
      });
    }

    // Check if user is the owner
    if (business.ownerId.toString() !== req.user.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only business owner can perform this action'
      });
    }

    req.business = business;
    next();
  } catch (error) {
    console.error('Business ownership check error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Check if user can access business data
const requireBusinessAccess = async (req, res, next) => {
  try {
    const businessId = req.params.businessId || req.body.businessId || req.user.businessId;
    
    // Check if user belongs to this business
    if (req.user.businessId.toString() !== businessId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this business data'
      });
    }

    next();
  } catch (error) {
    console.error('Business access check error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Rate limiting for sensitive operations
const sensitiveOperationLimit = (req, res, next) => {
  // This would integrate with a rate limiting service like Redis
  // For now, we'll just pass through
  next();
};

module.exports = {
  authenticateToken,
  requirePermission,
  requireBusinessOwnership,
  requireBusinessAccess,
  sensitiveOperationLimit
};
