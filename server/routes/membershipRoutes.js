const express = require('express');
const router = express.Router();
const {
    getMemberships,
    createMembership,
    updateMembership,
    deleteMembership,
    assignMembershipToVendor
} = require('../controllers/membershipController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
    .get(protect, admin, getMemberships)
    .post(protect, admin, createMembership);

router.route('/assign')
    .post(protect, admin, assignMembershipToVendor);

router.route('/:id')
    .put(protect, admin, updateMembership)
    .delete(protect, admin, deleteMembership);

module.exports = router;
