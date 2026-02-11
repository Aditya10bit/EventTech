const mongoose = require('mongoose');

const GuestSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    status: {
        type: String, // 'Invited', 'Confirmed', 'Declined'
        default: 'Invited'
    },
    rsvpDate: {
        type: Date
    }
}, { timestamps: true });

module.exports = mongoose.model('Guest', GuestSchema);
