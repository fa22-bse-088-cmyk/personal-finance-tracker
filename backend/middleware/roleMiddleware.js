const roleMiddleware = (role) => (req, res, next) => {
  if (!req.session || !req.session.role) return res.status(401).json({ message: 'Unauthorized' });
  if (req.session.role !== role) return res.status(403).json({ message: 'Forbidden: insufficient role' });
  return next();
};

module.exports = { roleMiddleware };
