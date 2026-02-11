const Membership = require('../models/Membership');
const Vendor = require('../models/Vendor');

// @desc    Get all membership types
// @route   GET /api/memberships
// @access  Private (Admin)
const getMemberships = async (req, res) => {
    try {
        const memberships = await Membership.find({});
        res.json(memberships);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a membership type
// @route   POST /api/memberships
// @access  Private (Admin)
const createMembership = async (req, res) => {
    try {
        const { name, price, duration_months, description, benefits } = req.body;
        const membership = new Membership({
            name,
            price,
            duration_months,
            description,
            benefits
        });
        const createdMembership = await membership.save();
        res.status(201).json(createdMembership);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update a membership type
// @route   PUT /api/memberships/:id
// @access  Private (Admin)
const updateMembership = async (req, res) => {
    try {
        const { name, price, duration_months, description, benefits } = req.body;
        const membership = await Membership.findById(req.params.id);

        if (membership) {
            membership.name = name || membership.name;
            membership.price = price || membership.price;
            membership.duration_months = duration_months || membership.duration_months;
            membership.description = description || membership.description;
            membership.benefits = benefits || membership.benefits;

            const updatedMembership = await membership.save();
            res.json(updatedMembership);
        } else {
            res.status(404).json({ message: 'Membership not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a membership type
// @route   DELETE /api/memberships/:id
// @access  Private (Admin)
const deleteMembership = async (req, res) => {
    try {
        const membership = await Membership.findById(req.params.id);
        if (membership) {
            await membership.deleteOne();
            res.json({ message: 'Membership removed' });
        } else {
            res.status(404).json({ message: 'Membership not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Assign membership to vendor
// @route   POST /api/memberships/assign
// @access  Private (Admin)
const assignMembershipToVendor = async (req, res) => {
    try {
        const { vendorId, membershipId } = req.body;

        const vendor = await Vendor.findById(vendorId);
        const membership = await Membership.findById(membershipId);

        if (!vendor || !membership) {
            return res.status(404).json({ message: 'Vendor or Membership not found' });
        }

        const startDate = new Date();
        const endDate = new Date();
        endDate.setMonth(endDate.getMonth() + membership.duration_months);

        vendor.membership = {
            membership_id: membership._id,
            start_date: startDate,
            end_date: endDate,
            status: 'Active'
        };

        await vendor.save();
        res.json({ message: 'Membership assigned successfully', vendor });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getMemberships,
    createMembership,
    updateMembership,
    deleteMembership,
    assignMembershipToVendor
};
