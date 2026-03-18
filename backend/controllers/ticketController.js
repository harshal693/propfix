const Ticket = require('../models/Ticket');
const Property = require('../models/Property');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const { sendSuccess, sendCreated, sendPaginated } = require('../utils/apiResponse');

/**
 * @desc    Create a new ticket
 * @route   POST /api/tickets
 * @access  Private (Tenant)
 */
const createTicket = async (req, res, next) => {
  const { title, description, propertyId, priority, category, notes } = req.body;

  // Verify property exists
  const property = await Property.findById(propertyId);
  if (!property) {
    return next(new AppError('Property not found', 404));
  }

  // Verify tenant belongs to property (or manager creating on behalf)
  if (req.user.role === 'tenant') {
    const isTenant = property.tenants.some((t) => t.toString() === req.user.id.toString());
    if (!isTenant) {
      return next(new AppError('You are not a tenant of this property', 403));
    }
  }

  // Process uploaded images
  const images = req.files
    ? req.files.map((file) => ({
        url: file.path || file.secure_url,
        publicId: file.filename || file.public_id,
      }))
    : [];

  const ticket = await Ticket.create({
    title,
    description,
    propertyId,
    tenantId: req.user.id,
    priority: priority || 'medium',
    category: category || 'other',
    notes,
    images,
    timeline: [
      {
        status: 'open',
        message: 'Ticket created',
        changedBy: req.user.id,
        changedAt: new Date(),
      },
    ],
  });

  await ticket.populate(['propertyId', 'tenantId']);

  return sendCreated(res, { ticket }, 'Ticket created successfully');
};

/**
 * @desc    Get all tickets (filtered by role)
 * @route   GET /api/tickets
 * @access  Private
 */
const getTickets = async (req, res, next) => {
  const {
    status,
    priority,
    category,
    propertyId,
    search,
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    sortOrder = 'desc',
  } = req.query;

  const query = {};

  // Role-based filtering
  if (req.user.role === 'tenant') {
    query.tenantId = req.user.id;
  } else if (req.user.role === 'contractor') {
    query.assignedContractorId = req.user.id;
  } else if (req.user.role === 'manager') {
    // Manager sees tickets for their properties
    const managedProperties = await Property.find({ managerId: req.user.id }).select('_id');
    const propertyIds = managedProperties.map((p) => p._id);
    query.propertyId = { $in: propertyIds };
  }

  // Additional filters
  if (status) query.status = status;
  if (priority) query.priority = priority;
  if (category) query.category = category;
  if (propertyId && req.user.role === 'manager') query.propertyId = propertyId;

  // Search
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const sortOptions = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

  const [tickets, total] = await Promise.all([
    Ticket.find(query)
      .populate('propertyId', 'name address')
      .populate('tenantId', 'name email avatar')
      .populate('assignedContractorId', 'name email phone avatar')
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit)),
    Ticket.countDocuments(query),
  ]);

  return sendPaginated(
    res,
    { tickets },
    {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / parseInt(limit)),
    }
  );
};

/**
 * @desc    Get single ticket
 * @route   GET /api/tickets/:id
 * @access  Private
 */
const getTicket = async (req, res, next) => {
  const ticket = await Ticket.findById(req.params.id)
    .populate('propertyId', 'name address managerId')
    .populate('tenantId', 'name email phone avatar')
    .populate('assignedContractorId', 'name email phone avatar')
    .populate('timeline.changedBy', 'name role');

  if (!ticket) {
    return next(new AppError('Ticket not found', 404));
  }

  // Access control
  if (req.user.role === 'tenant' && ticket.tenantId._id.toString() !== req.user.id) {
    return next(new AppError('Access denied', 403));
  }

  if (req.user.role === 'contractor' && ticket.assignedContractorId?._id?.toString() !== req.user.id) {
    return next(new AppError('Access denied', 403));
  }

  return sendSuccess(res, { ticket });
};

/**
 * @desc    Update ticket
 * @route   PATCH /api/tickets/:id
 * @access  Private
 */
const updateTicket = async (req, res, next) => {
  const ticket = await Ticket.findById(req.params.id);

  if (!ticket) {
    return next(new AppError('Ticket not found', 404));
  }

  const { role, id: userId } = req.user;

  // Role-based update permissions
  let allowedUpdates = [];

  if (role === 'tenant') {
    // Tenants can only edit their own open tickets
    if (ticket.tenantId.toString() !== userId) {
      return next(new AppError('Access denied', 403));
    }
    if (ticket.status !== 'open') {
      return next(new AppError('Cannot edit a ticket that is no longer open', 403));
    }
    allowedUpdates = ['title', 'description', 'category', 'notes'];
  } else if (role === 'manager') {
    allowedUpdates = ['priority', 'assignedContractorId', 'status', 'scheduledDate', 'estimatedCost', 'notes'];
  } else if (role === 'contractor') {
    if (ticket.assignedContractorId?.toString() !== userId) {
      return next(new AppError('Access denied', 403));
    }
    allowedUpdates = ['status', 'notes', 'actualCost'];
  }

  const updates = {};
  allowedUpdates.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  // Handle status change - add to timeline
  if (updates.status && updates.status !== ticket.status) {
    const statusMessages = {
      open: 'Ticket reopened',
      in_progress: 'Work has started on this ticket',
      resolved: 'Ticket has been resolved',
      closed: 'Ticket closed',
      on_hold: 'Ticket placed on hold',
    };

    ticket.timeline.push({
      status: updates.status,
      message: req.body.statusMessage || statusMessages[updates.status] || `Status changed to ${updates.status}`,
      changedBy: userId,
      changedAt: new Date(),
    });
  }

  // Handle contractor assignment - add to timeline
  if (updates.assignedContractorId && updates.assignedContractorId !== ticket.assignedContractorId?.toString()) {
    const contractor = await User.findById(updates.assignedContractorId);
    if (!contractor || contractor.role !== 'contractor') {
      return next(new AppError('Invalid contractor ID', 400));
    }
    ticket.timeline.push({
      status: ticket.status,
      message: `Assigned to contractor: ${contractor.name}`,
      changedBy: userId,
      changedAt: new Date(),
    });
    // Auto-set status to in_progress
    if (ticket.status === 'open') {
      ticket.status = 'in_progress';
      updates.status = 'in_progress';
    }
  }

  // Handle completion images upload
  if (req.files && req.files.length > 0 && role === 'contractor') {
    const completionImages = req.files.map((file) => ({
      url: file.path || file.secure_url,
      publicId: file.filename || file.public_id,
    }));
    ticket.completionImages.push(...completionImages);
  }

  Object.assign(ticket, updates);
  await ticket.save();

  await ticket.populate([
    { path: 'propertyId', select: 'name address' },
    { path: 'tenantId', select: 'name email avatar' },
    { path: 'assignedContractorId', select: 'name email phone avatar' },
    { path: 'timeline.changedBy', select: 'name role' },
  ]);

  return sendSuccess(res, { ticket }, 'Ticket updated successfully');
};

/**
 * @desc    Delete ticket
 * @route   DELETE /api/tickets/:id
 * @access  Private (Manager only)
 */
const deleteTicket = async (req, res, next) => {
  const ticket = await Ticket.findById(req.params.id);

  if (!ticket) {
    return next(new AppError('Ticket not found', 404));
  }

  await ticket.deleteOne();

  return sendSuccess(res, null, 'Ticket deleted successfully');
};

/**
 * @desc    Get ticket analytics
 * @route   GET /api/tickets/analytics
 * @access  Private (Manager)
 */
const getAnalytics = async (req, res, next) => {
  const managedProperties = await Property.find({ managerId: req.user.id }).select('_id');
  const propertyIds = managedProperties.map((p) => p._id);

  const [statusCounts, priorityCounts, categoryCounts, recentTickets] = await Promise.all([
    Ticket.aggregate([
      { $match: { propertyId: { $in: propertyIds } } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Ticket.aggregate([
      { $match: { propertyId: { $in: propertyIds } } },
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]),
    Ticket.aggregate([
      { $match: { propertyId: { $in: propertyIds } } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]),
    Ticket.find({ propertyId: { $in: propertyIds } })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('propertyId', 'name')
      .populate('tenantId', 'name'),
  ]);

  const formatCounts = (arr) => {
    return arr.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {});
  };

  const totalTickets = await Ticket.countDocuments({ propertyId: { $in: propertyIds } });

  return sendSuccess(res, {
    totalTickets,
    statusCounts: formatCounts(statusCounts),
    priorityCounts: formatCounts(priorityCounts),
    categoryCounts: formatCounts(categoryCounts),
    recentTickets,
  });
};

module.exports = { createTicket, getTickets, getTicket, updateTicket, deleteTicket, getAnalytics };
