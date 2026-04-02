import IPWhitelist from '../models/IPWhitelist.js';

// Get client IP from request
export const getClientIP = (req) => {
  // Check for forwarded IP (behind proxy/load balancer)
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  
  // Check for Cloudflare IP
  const cfIP = req.headers['cf-connecting-ip'];
  if (cfIP) {
    return cfIP;
  }
  
  // Fallback to direct connection IP
  return req.ip || req.connection.remoteAddress || req.socket.remoteAddress || '';
};

// Middleware to check IP against whitelist
export const checkIPWhitelist = async (req, res, next) => {
  try {
    const clientIP = getClientIP(req);
    
    // Skip check for localhost in development
    if (process.env.NODE_ENV === 'development' && 
        (clientIP === '127.0.0.1' || clientIP === '::1' || clientIP === '::ffff:127.0.0.1')) {
      req.clientIP = clientIP;
      return next();
    }
    
    // Check if IP is in whitelist
    const isAllowed = await IPWhitelist.isIPAllowed(clientIP);
    
    if (!isAllowed) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: Your IP address is not whitelisted',
        yourIP: clientIP
      });
    }
    
    // Attach client IP to request for logging/auditing
    req.clientIP = clientIP;
    next();
  } catch (error) {
    console.error('IP whitelist middleware error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error validating IP address'
    });
  }
};

// Optional middleware - log IP but don't block
export const logIP = async (req, res, next) => {
  req.clientIP = getClientIP(req);
  next();
};
