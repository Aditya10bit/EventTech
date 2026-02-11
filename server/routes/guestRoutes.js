const express = require('express');
const router = express.Router();
const { getGuests, addGuest, deleteGuest } = require('../controllers/guestController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
    .get(protect, getGuests)
    .post(protect, addGuest);

router.route('/:id')
    .delete(protect, deleteGuest);

module.exports = router;
