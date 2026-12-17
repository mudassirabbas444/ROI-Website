import Withdrawal from "../models/Withdrawal.js";
import User from "../models/User.js";

// Create withdrawal
export const createWithdrawal = async (withdrawalData) => {
    try {
        const withdrawal = new Withdrawal(withdrawalData);
        return await withdrawal.save();
    } catch (error) {
        throw new Error("Error creating withdrawal: " + error.message);
    }
};

// Get withdrawal by ID
export const getWithdrawalById = async (withdrawalId) => {
    try {
        return await Withdrawal.findById(withdrawalId)
            .populate('user', 'fullName email phone refCode');
    } catch (error) {
        throw new Error("Error fetching withdrawal: " + error.message);
    }
};

// Get withdrawals by user
export const getWithdrawalsByUser = async (userId, options = {}) => {
    try {
        const query = { user: userId };
        
        if (options.status) {
            query.status = options.status;
        }
        
        if (options.sinceDate) {
            query.createdAt = { $gte: options.sinceDate };
        }
        
        return await Withdrawal.find(query)
            .sort({ createdAt: -1 });
    } catch (error) {
        throw new Error("Error fetching user withdrawals: " + error.message);
    }
};

// Check if user has withdrawal in last 24 hours
export const hasRecentWithdrawal = async (userId) => {
    try {
        const twentyFourHoursAgo = new Date();
        twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24);
        
        const recentWithdrawal = await Withdrawal.findOne({
            user: userId,
            createdAt: { $gte: twentyFourHoursAgo }
        });
        
        return !!recentWithdrawal;
    } catch (error) {
        throw new Error("Error checking recent withdrawal: " + error.message);
    }
};

// Get all withdrawals with filters (for admin)
export const getAllWithdrawals = async (options = {}) => {
    try {
        const query = {};
        
        // Apply status filter if provided (capitalize first letter to match enum)
        if (options.status) {
            const status = options.status.charAt(0).toUpperCase() + options.status.slice(1).toLowerCase();
            query.status = status;
        }
        
        // Apply user filter - if specific userId provided, use it; otherwise ensure user exists
        if (options.userId) {
            query.user = options.userId;
        } else {
            // Only query withdrawals where user exists (if no specific userId filter)
            query.user = { $exists: true, $ne: null };
        }
        
        // First, get all withdrawals matching the query to filter properly
        const allWithdrawals = await Withdrawal.find(query)
            .populate('user', 'fullName email phone refCode')
            .sort({ createdAt: -1 });
        
        // Filter out withdrawals where user is null after population (user was deleted)
        const validWithdrawals = allWithdrawals.filter(w => {
            return w.user && w.user.fullName;
        });
        
        // Apply pagination to filtered results
        const page = parseInt(options.page) || 1;
        const limit = parseInt(options.limit) || 20;
        const skip = (page - 1) * limit;
        const paginatedWithdrawals = validWithdrawals.slice(skip, skip + limit);
        
        const total = validWithdrawals.length;
        
        return {
            withdrawals: paginatedWithdrawals,
            total,
            page,
            pages: Math.ceil(total / limit)
        };
    } catch (error) {
        throw new Error("Error fetching withdrawals: " + error.message);
    }
};

// Update withdrawal
export const updateWithdrawal = async (withdrawalId, updateData) => {
    try {
        const withdrawal = await Withdrawal.findByIdAndUpdate(
            withdrawalId,
            updateData,
            { new: true }
        )
        .populate('user', 'fullName email phone refCode');
        
        if (!withdrawal) {
            throw new Error("Withdrawal not found");
        }
        
        return withdrawal;
    } catch (error) {
        throw new Error("Error updating withdrawal: " + error.message);
    }
};

// Get user by ID
export const getUserById = async (userId) => {
    try {
        return await User.findById(userId);
    } catch (error) {
        throw new Error("Error fetching user: " + error.message);
    }
};

