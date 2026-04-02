// Role-based access control middleware

// Check if user has required role(s)
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Not authenticated' 
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        message: `User role '${req.user.role}' is not authorized to access this route` 
      });
    }

    next();
  };
};

// Permission helpers for specific actions
export const canViewRecords = (req, res, next) => {
  const allowedRoles = ['viewer', 'analyst', 'admin'];
  if (!allowedRoles.includes(req.user.role)) {
    return res.status(403).json({ 
      success: false, 
      message: 'Not authorized to view records' 
    });
  }
  next();
};

export const canCreateRecords = (req, res, next) => {
  const allowedRoles = ['analyst', 'admin'];
  if (!allowedRoles.includes(req.user.role)) {
    return res.status(403).json({ 
      success: false, 
      message: 'Not authorized to create records. Only analysts and admins can create records.' 
    });
  }
  next();
};

export const canModifyRecords = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ 
      success: false, 
      message: 'Not authorized to modify records. Only admins can update/delete records.' 
    });
  }
  next();
};

export const canManageUsers = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ 
      success: false, 
      message: 'Not authorized to manage users. Only admins can manage users.' 
    });
  }
  next();
};

export const canViewDashboard = (req, res, next) => {
  const allowedRoles = ['viewer', 'analyst', 'admin'];
  if (!allowedRoles.includes(req.user.role)) {
    return res.status(403).json({ 
      success: false, 
      message: 'Not authorized to view dashboard' 
    });
  }
  next();
};
