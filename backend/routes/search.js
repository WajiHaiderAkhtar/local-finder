const express = require('express');
const Address = require('../models/Address');
const Retailer = require('../models/Retailer');
const Order = require('../models/Order');
const { requireUser } = require('../middleware/auth');
const { getDistanceKm } = require('../utils/distance');

const router = express.Router();

// User initiates search
router.post('/', requireUser, async (req, res) => {
  try {
    const { productCategory, latitude, longitude } = req.body;

    if (!productCategory || latitude == null || longitude == null) {
      return res
        .status(400)
        .json({ message: 'productCategory, latitude and longitude are required' });
    }

    const addresses = await Address.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [longitude, latitude],
          },
          $maxDistance: 1000,
        },
      },
    });

    const addressIds = addresses.map((a) => a._id);

    const retailers = await Retailer.find({
      shopAddress: { $in: addressIds },
    });

    const order = await Order.create({
      user: req.userId,
      productCategory,
      userLocation: {
        latitude,
        longitude,
      },
    });

    const io = req.app.get('io');

    retailers.forEach((retailer) => {
      io.to(`retailer:${retailer._id.toString()}`).emit('searchRequest', {
        orderId: order._id.toString(),
        productCategory,
      });
    });

    res.json({
      orderId: order._id,
      retailersCount: retailers.length,
      message: 'Search request sent to nearby retailers',
    });
  } catch (err) {
    console.error('Search error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// User fetches results of YES retailers
router.get('/:orderId/results', requireUser, async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findById(orderId).populate({
      path: 'yesRetailers',
      populate: {
        path: 'shopAddress',
        model: 'Address',
      },
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const { userLocation } = order;

    const retailers = order.yesRetailers.map((retailer) => {
      const addr = retailer.shopAddress;
      let distanceKm = null;

      if (
        userLocation &&
        addr &&
        typeof userLocation.latitude === 'number' &&
        typeof userLocation.longitude === 'number' &&
        typeof addr.latitude === 'number' &&
        typeof addr.longitude === 'number'
      ) {
        distanceKm = getDistanceKm(
          userLocation.latitude,
          userLocation.longitude,
          addr.latitude,
          addr.longitude
        );
      }

      return {
        id: retailer._id,
        shopName: retailer.shopName,
        ownerName: retailer.ownerName,
        shopCategory: retailer.shopCategory,
        distanceKm,
      };
    });

    res.json({ retailers });
  } catch (err) {
    console.error('Get results error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

