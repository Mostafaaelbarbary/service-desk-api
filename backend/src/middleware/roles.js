/**
 * Usage: authorize('admin', 'agent') -> only admins and agents pass.
 * Must run AFTER authenticate(), since it reads req.user.role.
 */
function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'You do not have permission to perform this action' });
    }

    next();
  };
}

module.exports = authorize;
