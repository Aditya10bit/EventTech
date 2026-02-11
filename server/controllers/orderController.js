const Order = require('../models/Order');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res) => {
    const {
        items,
        total_price,
        payment_method,
        payment_status,
        transaction_id
    } = req.body;

    if (!items || items.length === 0) {
        return res.status(400).json({ message: 'No order items' });
    }

    try {
        const order = new Order({
            user: req.user._id,
            items: items.map(item => ({
                item: item._id,
                quantity: item.qty,
                price_at_booking: item.base_price
            })),
            total_price,
            status: 'Requested',
            payment_details: {
                method: payment_method, // 'Cash' or 'UPI'
                status: payment_status || 'Pending',
                transaction_id: transaction_id || null
            }
        });

        const createdOrder = await order.save();
        res.status(201).json(createdOrder);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all orders (Admin)
// @route   GET /api/orders
// @access  Private/Admin
const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find({})
            .populate('user', 'id name email')
            .populate({
                path: 'items.item',
                select: 'name category base_price',
                populate: {
                    path: 'vendor',
                    select: 'name'
                }
            })
            .sort({ createdAt: -1 });

        // Transform the data to flatten item details for easier frontend consumption
        const transformedOrders = orders.map(order => {
            const orderObj = order.toObject();
            orderObj.items = orderObj.items.map(orderItem => ({
                _id: orderItem.item?._id,
                name: orderItem.item?.name,
                category: orderItem.item?.category,
                vendor_name: orderItem.item?.vendor?.name,
                price: orderItem.price_at_booking || orderItem.item?.base_price,
                quantity: orderItem.quantity
            }));
            return orderObj;
        });

        res.json(transformedOrders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = async (req, res) => {
    console.log('Update Order Status Request:', req.params.id, req.body);
    try {
        const order = await Order.findById(req.params.id);


        if (order) {
            order.status = req.body.status || order.status;
            if (req.body.payment_status) {
                order.payment_details.status = req.body.payment_status;
            }

            const updatedOrder = await order.save();
            res.json(updatedOrder);
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { createOrder, getMyOrders, getAllOrders, updateOrderStatus };
