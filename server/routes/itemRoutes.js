const express = require('express');
const router = express.Router();
const { getItems, createItem, deleteItem, updateItem } = require('../controllers/itemController');
const { protect } = require('../middleware/authMiddleware');

router.route('/').get(protect, getItems).post(protect, createItem);
router.route('/:id').delete(protect, deleteItem).put(protect, updateItem);

module.exports = router;
