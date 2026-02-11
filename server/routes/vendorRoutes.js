const express = require('express');
const router = express.Router();
const { getVendors, createVendor, getMyItems, getMyOrders } = require('../controllers/vendorController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/me/items', protect, getMyItems);
router.get('/me/orders', protect, getMyOrders);

router.route('/')
    .get(protect, getVendors)
    .post(protect, admin, createVendor);

module.exports = router;
