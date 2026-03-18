const express = require('express');
const router = express.Router();
const {
  createTicket, getTickets, getTicket, updateTicket, deleteTicket, getAnalytics,
} = require('../controllers/ticketController');
const { protect, restrictTo } = require('../middlewares/auth');
const { uploadTicketImages, uploadCompletionImages } = require('../config/cloudinary');

router.use(protect);

router.get('/analytics', restrictTo('manager'), getAnalytics);

router
  .route('/')
  .get(getTickets)
  .post(restrictTo('tenant', 'manager'), uploadTicketImages.array('images', 5), createTicket);

router
  .route('/:id')
  .get(getTicket)
  .patch(uploadCompletionImages.array('completionImages', 5), updateTicket)
  .delete(restrictTo('manager'), deleteTicket);

module.exports = router;
