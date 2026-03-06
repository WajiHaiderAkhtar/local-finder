const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

const generateAccessToken = (id, role) => {
  const secret = process.env.JWT_SECRET;
  const expiresIn = process.env.JWT_EXPIRES_IN || '1d';

  if (!secret) {
    throw new Error('JWT_SECRET is not set');
  }

  return jwt.sign({ id, role }, secret, { expiresIn });
};

// Generate a refresh token using a random string hashed with bcrypt
// For this prototype we just store the hash directly as the refresh token.
const generateRefreshToken = () => {
  const plain = Math.random().toString(36).slice(2) + Date.now().toString(36);
  const saltRounds = 10;
  const hash = bcrypt.hashSync(plain, saltRounds);
  return hash;
};

module.exports = { generateAccessToken, generateRefreshToken };

