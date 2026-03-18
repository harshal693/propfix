const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Property name is required'],
      trim: true,
      minlength: [2, 'Property name must be at least 2 characters'],
      maxlength: [200, 'Property name cannot exceed 200 characters'],
    },
    address: {
      street: { type: String, required: true, trim: true },
      city: { type: String, required: true, trim: true },
      state: { type: String, required: true, trim: true },
      zipCode: { type: String, required: true, trim: true },
      country: { type: String, default: 'US', trim: true },
    },
    managerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Manager is required'],
    },
    tenants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    description: {
      type: String,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    propertyType: {
      type: String,
      enum: ['apartment', 'house', 'commercial', 'condo', 'townhouse', 'other'],
      default: 'apartment',
    },
    units: {
      type: Number,
      default: 1,
      min: 1,
    },
    image: {
      type: String,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual for full address
propertySchema.virtual('fullAddress').get(function () {
  const { street, city, state, zipCode, country } = this.address;
  return `${street}, ${city}, ${state} ${zipCode}, ${country}`;
});

// Indexes
propertySchema.index({ managerId: 1 });
propertySchema.index({ 'address.city': 1 });

const Property = mongoose.model('Property', propertySchema);
module.exports = Property;
