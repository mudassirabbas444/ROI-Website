import Support from "../models/Support.js";

// Create support ticket
export const createSupport = async (supportData) => {
    try {
        const support = new Support(supportData);
        return await support.save();
    } catch (error) {
        throw new Error("Error creating support ticket: " + error.message);
    }
};

// Get support ticket by ID
export const getSupportById = async (supportId) => {
    try {
        return await Support.findById(supportId)
            .populate('user', 'fullName email phone')
            .populate('respondedBy', 'fullName email');
    } catch (error) {
        throw new Error("Error fetching support ticket: " + error.message);
    }
};

// Get support tickets by user
export const getSupportByUser = async (userId, options = {}) => {
    try {
        const page = parseInt(options.page) || 1;
        const limit = parseInt(options.limit) || 20;
        const skip = (page - 1) * limit;

        const query = { user: userId };
        
        if (options.status) {
            query.status = options.status;
        }

        const supports = await Support.find(query)
            .populate('user', 'fullName email phone')
            .populate('respondedBy', 'fullName email')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Support.countDocuments(query);

        return {
            supports,
            total,
            page,
            pages: Math.ceil(total / limit)
        };
    } catch (error) {
        throw new Error("Error fetching support tickets: " + error.message);
    }
};

// Get all support tickets (admin)
export const getAllSupport = async (options = {}) => {
    try {
        const page = parseInt(options.page) || 1;
        const limit = parseInt(options.limit) || 20;
        const skip = (page - 1) * limit;

        const query = {};
        
        if (options.status) {
            query.status = options.status;
        }

        if (options.userId) {
            query.user = options.userId;
        }

        // Search filter
        if (options.search) {
            query.$or = [
                { subject: { $regex: options.search, $options: 'i' } },
                { message: { $regex: options.search, $options: 'i' } }
            ];
        }

        const supports = await Support.find(query)
            .populate('user', 'fullName email phone refCode')
            .populate('respondedBy', 'fullName email')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Support.countDocuments(query);

        return {
            supports,
            total,
            page,
            pages: Math.ceil(total / limit)
        };
    } catch (error) {
        throw new Error("Error fetching support tickets: " + error.message);
    }
};

// Update support ticket
export const updateSupport = async (supportId, updateData) => {
    try {
        return await Support.findByIdAndUpdate(
            supportId,
            updateData,
            { new: true }
        )
        .populate('user', 'fullName email phone')
        .populate('respondedBy', 'fullName email');
    } catch (error) {
        throw new Error("Error updating support ticket: " + error.message);
    }
};

// Delete support ticket
export const deleteSupport = async (supportId) => {
    try {
        return await Support.findByIdAndDelete(supportId);
    } catch (error) {
        throw new Error("Error deleting support ticket: " + error.message);
    }
};

// Get support statistics (admin)
export const getSupportStats = async () => {
    try {
        const total = await Support.countDocuments();
        const open = await Support.countDocuments({ status: 'Open' });
        const inProgress = await Support.countDocuments({ status: 'In Progress' });
        const resolved = await Support.countDocuments({ status: 'Resolved' });
        const closed = await Support.countDocuments({ status: 'Closed' });

        return {
            total,
            open,
            inProgress,
            resolved,
            closed
        };
    } catch (error) {
        throw new Error("Error fetching support statistics: " + error.message);
    }
};

