const checkEmailVerified = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  if (!req.user.isEmailVerified) {
    return res.status(403).json({ 
      message: 'Please verify your email before accessing this resource',
      emailNotVerified: true
    });
  }

  next();
};

module.exports = checkEmailVerified;
