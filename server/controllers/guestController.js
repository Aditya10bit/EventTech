const Guest = require('../models/Guest');

// @desc    Get user guests
// @route   GET /api/guests
// @access  Private
const getGuests = async (req, res) => {
    try {
        const guests = await Guest.find({ user: req.user._id });
        res.json(guests);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Add a guest
// @route   POST /api/guests
// @access  Private
const addGuest = async (req, res) => {
    const { name, email } = req.body;
    try {
        const guest = await Guest.create({
            user: req.user._id,
            name,
            email
        });
        res.status(201).json(guest);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a guest
// @route   DELETE /api/guests/:id
// @access  Private
const deleteGuest = async (req, res) => {
    try {
        const guest = await Guest.findById(req.params.id);
        if (!guest) return res.status(404).json({ message: 'Guest not found' });

        if (guest.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        await guest.deleteOne();
        res.json({ message: 'Guest removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getGuests, addGuest, deleteGuest };
