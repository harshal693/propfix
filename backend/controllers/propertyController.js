const Property = require('../models/Property');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const { sendSuccess, sendCreated } = require('../utils/apiResponse');

/**
 * @desc    Create property
 * @route   POST /api/properties
 * @access  Private (Manager)
 */
const createProperty = async (req, res, next) => {
  const property = await Property.create({
    ...req.body,
    managerId: req.user.id,
  });

  // Add property to manager's properties array
  await User.findByIdAndUpdate(req.user.id, {
    $addToSet: { properties: property._id },
  });

  return sendCreated(res, { property }, 'Property created successfully');
};

/**
 * @desc    Get all properties
 * @route   GET /api/properties
 * @access  Private
 */
const getProperties = async (req, res, next) => {
  let query = {};

  if (req.user.role === 'manager') {
    query.managerId = req.user.id;
  } else if (req.user.role === 'tenant') {
    query.tenants = req.user.id;
  }

  const properties = await Property.find(query)
    .populate('managerId', 'name email phone')
    .populate('tenants', 'name email phone')
    .sort({ createdAt: -1 });

  return sendSuccess(res, { properties });
};

/**
 * @desc    Get single property
 * @route   GET /api/properties/:id
 * @access  Private
 */
const getProperty = async (req, res, next) => {
  const property = await Property.findById(req.params.id)
    .populate('managerId', 'name email phone avatar')
    .populate('tenants', 'name email phone avatar');

  if (!property) {
    return next(new AppError('Property not found', 404));
  }

  return sendSuccess(res, { property });
};

/**
 * @desc    Update property
 * @route   PATCH /api/properties/:id
 * @access  Private (Manager)
 */
const updateProperty = async (req, res, next) => {
  const property = await Property.findOne({
    _id: req.params.id,
    managerId: req.user.id,
  });

  if (!property) {
    return next(new AppError('Property not found or access denied', 404));
  }

  const allowedFields = ['name', 'address', 'description', 'propertyType', 'units', 'image'];
  const updates = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  const updatedProperty = await Property.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });

  return sendSuccess(res, { property: updatedProperty }, 'Property updated');
};

/**
 * @desc    Add tenant to property
 * @route   POST /api/properties/:id/tenants
 * @access  Private (Manager)
 */
const addTenant = async (req, res, next) => {
  const { tenantEmail } = req.body;

  const property = await Property.findOne({ _id: req.params.id, managerId: req.user.id });
  if (!property) {
    return next(new AppError('Property not found or access denied', 404));
  }

  const tenant = await User.findOne({ email: tenantEmail, role: 'tenant' });
  if (!tenant) {
    return next(new AppError('Tenant not found with this email', 404));
  }

  // Add to property
  await Property.findByIdAndUpdate(req.params.id, {
    $addToSet: { tenants: tenant._id },
  });

  // Add property to tenant's list
  await User.findByIdAndUpdate(tenant._id, {
    $addToSet: { properties: property._id },
  });

  return sendSuccess(res, null, 'Tenant added to property successfully');
};

/**
 * @desc    Remove tenant from property
 * @route   DELETE /api/properties/:id/tenants/:tenantId
 * @access  Private (Manager)
 */
const removeTenant = async (req, res, next) => {
  const property = await Property.findOne({ _id: req.params.id, managerId: req.user.id });
  if (!property) {
    return next(new AppError('Property not found or access denied', 404));
  }

  await Property.findByIdAndUpdate(req.params.id, {
    $pull: { tenants: req.params.tenantId },
  });

  await User.findByIdAndUpdate(req.params.tenantId, {
    $pull: { properties: property._id },
  });

  return sendSuccess(res, null, 'Tenant removed from property');
};

module.exports = { createProperty, getProperties, getProperty, updateProperty, addTenant, removeTenant };
