const Comment = require('../models/Comment');
const Ticket = require('../models/Ticket');
const AppError = require('../utils/AppError');
const { sendSuccess, sendCreated } = require('../utils/apiResponse');

/**
 * @desc    Get comments for a ticket
 * @route   GET /api/comments/:ticketId
 * @access  Private
 */
const getComments = async (req, res, next) => {
  const ticket = await Ticket.findById(req.params.ticketId);
  if (!ticket) return next(new AppError('Ticket not found', 404));

  const query = { ticketId: req.params.ticketId };
  // Tenants cannot see internal comments
  if (req.user.role === 'tenant') query.isInternal = false;

  const comments = await Comment.find(query)
    .populate('userId', 'name email avatar role')
    .sort({ createdAt: 1 });

  return sendSuccess(res, { comments });
};

/**
 * @desc    Add comment to ticket
 * @route   POST /api/comments/:ticketId
 * @access  Private
 */
const addComment = async (req, res, next) => {
  const ticket = await Ticket.findById(req.params.ticketId);
  if (!ticket) return next(new AppError('Ticket not found', 404));

  // Tenants can only comment on their own tickets
  if (req.user.role === 'tenant' && ticket.tenantId.toString() !== req.user.id) {
    return next(new AppError('Access denied', 403));
  }

  // Only managers/contractors can post internal notes
  const isInternal = req.body.isInternal && req.user.role !== 'tenant';

  const comment = await Comment.create({
    ticketId: req.params.ticketId,
    userId: req.user.id,
    message: req.body.message,
    isInternal,
  });

  await comment.populate('userId', 'name email avatar role');

  return sendCreated(res, { comment }, 'Comment added');
};

/**
 * @desc    Delete comment
 * @route   DELETE /api/comments/:id
 * @access  Private
 */
const deleteComment = async (req, res, next) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) return next(new AppError('Comment not found', 404));

  if (comment.userId.toString() !== req.user.id && req.user.role !== 'manager') {
    return next(new AppError('Access denied', 403));
  }

  await comment.deleteOne();
  return sendSuccess(res, null, 'Comment deleted');
};

module.exports = { getComments, addComment, deleteComment };
