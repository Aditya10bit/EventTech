const Vendor = require('../models/Vendor');

// @desc    Get all vendors or filter by category
// @route   GET /api/vendors
// @access  Private
const getVendors = async (req, res) => {
    try {
        const keyword = req.query.category
            ? {
                category: {
                    $regex: req.query.category,
                    $options: 'i',
                },
            }
            : {};

        const vendors = await Vendor.find({ ...keyword, status: 'Active' });
        res.json(vendors);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create new vendor
// @route   POST /api/vendors
// @access  Private/Admin
const createVendor = async (req, res) => {
    const { name, category, rating, status, items } = req.body;

    try {
        const vendor = new Vendor({
            name,
            category,
            rating: rating || 0,
            status: status || 'Active',
            items: items || []
        });

        const createdVendor = await vendor.save();
        res.status(201).json(createdVendor);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const Item = require('../models/Item');
const Order = require('../models/Order');

// ... (previous functions)

// @desc    Get logged-in vendor's items
// @route   GET /api/vendors/me/items
// @access  Private/Vendor
const getMyItems = async (req, res) => {
    try {
        const vendor = await Vendor.findOne({ user: req.user._id });
        if (!vendor) return res.status(404).json({ message: 'Vendor profile not found' });

        const items = await Item.find({ vendor: vendor._id });
        res.json(items);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get orders for logged-in vendor
// @route   GET /api/vendors/me/orders
// @access  Private/Vendor
const getMyOrders = async (req, res) => {
    try {
        const vendor = await Vendor.findOne({ user: req.user._id });
        if (!vendor) return res.status(404).json({ message: 'Vendor profile not found' });

        // Find orders that contain any item from this vendor
        // Complex query: Look inside 'items' array, where 'item' (ref) -> has 'vendor' == vendor._id
        // However, Order.items stores 'item' ID. 
        // We first find all items belonging to this vendor.
        const vendorItems = await Item.find({ vendor: vendor._id }).select('_id');
        const vendorItemIds = vendorItems.map(i => i._id);

        const orders = await Order.find({
            'items.item': { $in: vendorItemIds }
        }).populate('user', 'name email')
            .populate({
                path: 'items.item',
                select: 'name base_price vendor'
            });

        // Filter out items in the order that NOT form this vendor (optional, but good for privacy)
        // For now, returning the whole order is okay, but purely we should maybe flag them.
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getVendors, createVendor, getMyItems, getMyOrders };
