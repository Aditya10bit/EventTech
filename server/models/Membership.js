const mongoose = require('mongoose');

const MembershipSchema = new mongoose.Schema({
    name: {
        type: String, // e.g., 'Silver', 'Gold', 'Platinum'
        required: true,
        unique: true
    },
    price: {
        type: Number,
        required: true
    },
    duration_months: {
        type: Number,
        default: 12
    },
    description: {
        type: String
    },
    benefits: [String] // List of benefits e.g. "Featured Listing", "Unlimited Items"
}, { timestamps: true });

module.exports = mongoose.model('Membership', MembershipSchema);
