const mongoose = require('mongoose');

const VendorSchema = new mongoose.Schema({
    name: {
        type: String, // Vendor name or Linked User Name
        required: true,
    },
    category: {
        type: String, // e.g., Catering, Florist, Audio/Visual
        required: true,
    },
    rating: {
        type: Number,
        default: 0,
    },
    status: {
        type: String,
        enum: ['Active', 'Inactive'],
        default: 'Active',
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // Link to a User account if needed
    },
    membership: {
        type: {
            membership_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Membership' },
            start_date: Date,
            end_date: Date,
            status: { type: String, enum: ['Active', 'Expired', 'None'], default: 'None' }
        },
        default: { status: 'None' }
    }
}, { timestamps: true });

module.exports = mongoose.model('Vendor', VendorSchema);
