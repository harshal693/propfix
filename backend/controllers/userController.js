const User = require('../models/User');
const AppError = require('../utils/AppError');
const { sendSuccess } = require('../utils/apiResponse');

/**
 * @desc    Get all users
 * @route   GET /api/users
 * @access  Private (Manager)
 */
const getUsers = async (req, res, next) => {
  const { role, search, page = 1, limit = 20 } = req.query;
  const query = { isActive: true };

  if (role) query.role = role;
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [users, total] = await Promise.all([
    User.find(query).select('-password').sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
    User.countDocuments(query),
  ]);

  return sendSuccess(res, {
    users,
    pagination: { total, page: parseInt(page), limit: parseInt(limit), totalPages: Math.ceil(total / parseInt(limit)) },
  });
};

/**
 * @desc    Get single user
 * @route   GET /api/users/:id
 * @access  Private (Manager)
 */
const getUser = async (req, res, next) => {
  const user = await User.findById(req.params.id).select('-password').populate('properties', 'name address');
  if (!user) return next(new AppError('User not found', 404));
  return sendSuccess(res, { user });
};

/**
 * @desc    Update user (manager action)
 * @route   PATCH /api/users/:id
 * @access  Private (Manager)
 */
const updateUser = async (req, res, next) => {
  const allowedFields = ['name', 'phone', 'isActive', 'role'];
  const updates = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true }).select('-password');
  if (!user) return next(new AppError('User not found', 404));

  return sendSuccess(res, { user }, 'User updated');
};

/**
 * @desc    Get all contractors
 * @route   GET /api/users/contractors
 * @access  Private (Manager)
 */
const getContractors = async (req, res, next) => {
  const contractors = await User.find({ role: 'contractor', isActive: true }).select('name email phone avatar');
  return sendSuccess(res, { contractors });
};

module.exports = { getUsers, getUser, updateUser, getContractors };
