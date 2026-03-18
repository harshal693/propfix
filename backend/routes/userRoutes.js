const express = require('express');
const router = express.Router();
const { getUsers, getUser, updateUser, getContractors } = require('../controllers/userController');
const { protect, restrictTo } = require('../middlewares/auth');

router.use(protect);

router.get('/contractors', restrictTo('manager'), getContractors);
router.route('/').get(restrictTo('manager'), getUsers);
router.route('/:id').get(restrictTo('manager'), getUser).patch(restrictTo('manager'), updateUser);

module.exports = router;
