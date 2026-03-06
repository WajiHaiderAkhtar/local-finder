const jwt = require('jsonwebtoken');

const auth =
  (expectedRole) =>
  (req, res, next) => {
    const header = req.headers.authorization;

    if (!header || !header.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const token = header.split(' ')[1];

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      if (expectedRole && decoded.role !== expectedRole) {
        return res.status(403).json({ message: 'Forbidden' });
      }

      req.userId = decoded.id;
      req.role = decoded.role;
      next();
    } catch (err) {
      return res.status(401).json({ message: 'Invalid token' });
    }
  };

const requireUser = auth('user');
const requireRetailer = auth('retailer');

module.exports = { requireUser, requireRetailer };

