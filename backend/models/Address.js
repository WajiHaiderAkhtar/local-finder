const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema(
  {
    longitude: { type: Number, required: true },
    latitude: { type: Number, required: true },
    addressLine: { type: String },
    pincode: { type: String },
    state: { type: String },
    city: { type: String },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
      },
    },
  },
  { timestamps: true }
);

addressSchema.index({ location: '2dsphere' });

addressSchema.pre('save', function () {
  if (
    typeof this.longitude === 'number' &&
    typeof this.latitude === 'number'
  ) {
    this.location = {
      type: 'Point',
      coordinates: [this.longitude, this.latitude],
    };
  }
});

const Address = mongoose.model('Address', addressSchema);

module.exports = Address;

