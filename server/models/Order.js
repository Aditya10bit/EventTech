const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    items: [
        {
            item: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Item',
                required: true,
            },
            quantity: {
                type: Number,
                required: true,
                default: 1,
            },
            price_at_booking: { // Capture price at time of order
                type: Number
            }
        }
    ],
    total_price: {
        type: Number,
        required: true,
    },
    status: {
        type: String,
        enum: ['Requested', 'Confirmed', 'In Progress', 'Vendor Assigned', 'Dispatched', 'Completed', 'Cancelled'],
        default: 'Requested',
    },
    payment_details: {
        method: { type: String, enum: ['Cash', 'UPI'] },
        transaction_id: { type: String },
        status: { type: String, enum: ['Pending', 'Paid'], default: 'Pending' }
    }
}, { timestamps: true });

module.exports = mongoose.model('Order', OrderSchema);
