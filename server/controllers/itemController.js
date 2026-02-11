const Item = require('../models/Item');

// @desc    Get all items or filter by vendor/category
// @route   GET /api/items
// @access  Private
const getItems = async (req, res) => {
    try {
        let query = {};

        if (req.query.vendor) {
            query.vendor = req.query.vendor;
        }

        if (req.query.category) {
            query.category = { $regex: req.query.category, $options: 'i' };
        }

        // Populate vendor info if needed
        const items = await Item.find(query).populate('vendor', 'name rating');
        res.json(items);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a new item
// @route   POST /api/items
// @access  Private (Vendor only)
const createItem = async (req, res) => {
    try {
        const { name, description, base_price, category } = req.body;

        // Find vendor associated with logged in user
        const Vendor = require('../models/Vendor');
        const vendor = await Vendor.findOne({ user: req.user._id });

        if (!vendor) {
            return res.status(404).json({ message: 'Vendor profile not found for this user' });
        }

        const item = new Item({
            name,
            description,
            base_price,
            category: category || vendor.category, // Default to vendor category if not provided
            vendor: vendor._id
        });

        const createdItem = await item.save();
        res.status(201).json(createdItem);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete an item
// @route   DELETE /api/items/:id
// @access  Private (Vendor only)
const deleteItem = async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);

        if (item) {
            await item.deleteOne();
            res.json({ message: 'Item removed' });
        } else {
            res.status(404).json({ message: 'Item not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update an item
// @route   PUT /api/items/:id
// @access  Private (Vendor only)
const updateItem = async (req, res) => {
    try {
        const { name, description, base_price, category } = req.body;
        const item = await Item.findById(req.params.id);

        if (item) {
            item.name = name || item.name;
            item.description = description || item.description;
            item.base_price = base_price || item.base_price;
            item.category = category || item.category;

            const updatedItem = await item.save();
            res.json(updatedItem);
        } else {
            res.status(404).json({ message: 'Item not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getItems, createItem, deleteItem, updateItem };
