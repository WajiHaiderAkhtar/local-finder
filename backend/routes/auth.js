const express = require('express');
const bcrypt = require('bcryptjs');
const passport = require('passport');
const User = require('../models/User');
const Retailer = require('../models/Retailer');
const Address = require('../models/Address');
const { generateAccessToken, generateRefreshToken } = require('../utils/jwtToken');

const router = express.Router();

// Helper to create or reuse address document
const createAddress = async (data) => {
  const { longitude, latitude, addressLine, pincode, state, city } = data;

  if (longitude == null || latitude == null) {
    return null;
  }

  const address = new Address({
    longitude,
    latitude,
    addressLine,
    pincode,
    state,
    city,
  });

  await address.save();
  return address;
};

// User register
router.post('/user/register', async (req, res) => {
  try {
    const { name, email, number, password, longitude, latitude, addressLine, pincode, state, city } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    let address = null;
    if (longitude != null && latitude != null) {
      address = await createAddress({
        longitude,
        latitude,
        addressLine,
        pincode,
        state,
        city,
      });
    }

    const refreshToken = generateRefreshToken();

    const user = await User.create({
      name,
      email,
      number,
      passwordHash,
      refreshToken,
      address: address ? address._id : undefined,
    });

    const token = generateAccessToken(user._id, 'user');

    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (err) {
    console.error('User register error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// User login
router.post('/user/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email });
    if (!user || !user.passwordHash) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateAccessToken(user._id, 'user');

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (err) {
    console.error('User login error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Retailer register
router.post('/retailer/register', async (req, res) => {
  try {
    const {
      ownerName,
      shopName,
      ownerNumber,
      shopCategory,
      email,
      password,
      longitude,
      latitude,
      addressLine,
      pincode,
      state,
      city,
    } = req.body;

    if (!ownerName || !shopName || !email || !password) {
      return res.status(400).json({ message: 'Owner name, shop name, email and password are required' });
    }

    const existing = await Retailer.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    let address = null;
    if (longitude != null && latitude != null) {
      address = await createAddress({
        longitude,
        latitude,
        addressLine,
        pincode,
        state,
        city,
      });
    }

    const refreshToken = generateRefreshToken();

    const retailer = await Retailer.create({
      ownerName,
      shopName,
      ownerNumber,
      shopCategory,
      email,
      passwordHash,
      refreshToken,
      shopAddress: address ? address._id : undefined,
    });

    const token = generateAccessToken(retailer._id, 'retailer');

    res.status(201).json({
      token,
      retailer: {
        id: retailer._id,
        ownerName: retailer.ownerName,
        shopName: retailer.shopName,
        email: retailer.email,
      },
    });
  } catch (err) {
    console.error('Retailer register error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Retailer login
router.post('/retailer/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const retailer = await Retailer.findOne({ email });
    if (!retailer || !retailer.passwordHash) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const match = await bcrypt.compare(password, retailer.passwordHash);
    if (!match) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateAccessToken(retailer._id, 'retailer');

    res.json({
      token,
      retailer: {
        id: retailer._id,
        ownerName: retailer.ownerName,
        shopName: retailer.shopName,
        email: retailer.email,
      },
    });
  } catch (err) {
    console.error('Retailer login error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Google OAuth for user
router.get(
  '/user/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

router.get(
  '/user/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: '/' }),
  (req, res) => {
    const user = req.user;
    const token = generateAccessToken(user._id, 'user');
    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const redirectUrl = `${clientUrl}/google-success?token=${token}`;
    res.redirect(redirectUrl);
  }
);

module.exports = router;

