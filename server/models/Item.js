const mongoose = require('mongoose');

const ItemSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    description: {
        type: String,
    },
    base_price: {
        type: Number,
        required: true,
    },
    vendor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Vendor',
        required: true,
    },
    category: {
        type: String, // Helper for filtering
    }
}, { timestamps: true });

module.exports = mongoose.model('Item', ItemSchema);
