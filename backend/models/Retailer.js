const mongoose = require('mongoose');

const retailerSchema = new mongoose.Schema(
  {
    shopId: { type: String },
    ownerName: { type: String, required: true },
    shopName: { type: String, required: true },
    ownerNumber: { type: String },
    shopCategory: { type: String },
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String },
    avatar: { type: String },
    refreshToken: { type: String },
    googleId: { type: String },
    trustValue: { type: Number, default: 0 },
    shopAddress: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Address',
    },
  },
  { timestamps: true }
);

const Retailer = mongoose.model('Retailer', retailerSchema);

module.exports = Retailer;

