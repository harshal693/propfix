const express = require('express');
const router = express.Router();
const {
  createProperty, getProperties, getProperty, updateProperty, addTenant, removeTenant,
} = require('../controllers/propertyController');
const { protect, restrictTo } = require('../middlewares/auth');

router.use(protect);

router.route('/').get(getProperties).post(restrictTo('manager'), createProperty);
router.route('/:id').get(getProperty).patch(restrictTo('manager'), updateProperty);
router.post('/:id/tenants', restrictTo('manager'), addTenant);
router.delete('/:id/tenants/:tenantId', restrictTo('manager'), removeTenant);

module.exports = router;
