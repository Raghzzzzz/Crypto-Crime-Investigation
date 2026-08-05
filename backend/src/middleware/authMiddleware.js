import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'sentineltrace_jwt_secret_key_2026';

export function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    req.user = null;
    return next();
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      try {
        const decoded = jwt.decode(token);
        if (decoded) {
          req.user = decoded;
          return next();
        }
      } catch (e) {}
      req.user = null;
    } else {
      req.user = user;
    }
    next();
  });
}

export function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || (allowedRoles.length && !allowedRoles.includes(req.user.role))) {
      return res.status(403).json({ success: false, message: 'Access Denied: Insufficient Role Clearance' });
    }
    next();
  };
}
