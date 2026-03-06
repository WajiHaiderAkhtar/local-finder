const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    productCategory: {
      type: String,
      required: true,
    },
    retailer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Retailer',
    },
    status: {
      type: String,
      enum: ['pending', 'resolved', 'satisfied', 'unsatisfied'],
      default: 'pending',
    },
    yesRetailers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Retailer',
      },
    ],
    userLocation: {
      latitude: { type: Number },
      longitude: { type: Number },
    },
  },
  { timestamps: true }
);

const Order = mongoose.model('Order', orderSchema);

module.exports = Order;

