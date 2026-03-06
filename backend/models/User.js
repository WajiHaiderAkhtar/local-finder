const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    number: { type: String },
    passwordHash: { type: String },
    refreshToken: { type: String },
    avatar: { type: String },
    googleId: { type: String },
    address: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Address',
    },
  },
  { timestamps: true }
);

const User = mongoose.model('User', userSchema);

module.exports = User;

