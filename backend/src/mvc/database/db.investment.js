import Investment from "../models/Investment.js";
import Plan from "../models/Plan.js";
import User from "../models/User.js";

// Create investment
export const createInvestment = async (investmentData) => {
    try {
        const investment = new Investment(investmentData);
        return await investment.save();
    } catch (error) {
        throw new Error("Error creating investment: " + error.message);
    }
};

// Get investment by ID
export const getInvestmentById = async (investmentId) => {
    try {
        return await Investment.findById(investmentId)
            .populate('user', 'fullName email phone refCode')
            .populate('plan', 'name amount dailyEarning');
    } catch (error) {
        throw new Error("Error fetching investment: " + error.message);
    }
};

// Get investments by user
export const getInvestmentsByUser = async (userId, options = {}) => {
    try {
        const query = { user: userId };
        
        if (options.status) {
            query.status = options.status;
        }
        
        return await Investment.find(query)
            .populate('plan', 'name amount dailyEarning')
            .sort({ createdAt: -1 });
    } catch (error) {
        throw new Error("Error fetching user investments: " + error.message);
    }
};

// Get all investments with filters (for admin)
export const getAllInvestments = async (options = {}) => {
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
            // Only query investments where user exists (if no specific userId filter)
            query.user = { $exists: true, $ne: null };
        }
        
        // First, get all investments matching the query to filter properly
        const allInvestments = await Investment.find(query)
            .populate({
                path: 'user',
                select: 'fullName email phone refCode'
            })
            .populate('plan', 'name amount dailyEarning')
            .sort({ createdAt: -1 });
        
        // Filter out investments where user is null after population (user was deleted)
        const validInvestments = allInvestments.filter(inv => {
            return inv.user && inv.user.fullName;
        });
        
        // Apply pagination to filtered results
        const page = parseInt(options.page) || 1;
        const limit = parseInt(options.limit) || 20;
        const skip = (page - 1) * limit;
        const paginatedInvestments = validInvestments.slice(skip, skip + limit);
        
        const total = validInvestments.length;
        
        return {
            investments: paginatedInvestments,
            total,
            page,
            pages: Math.ceil(total / limit)
        };
    } catch (error) {
        throw new Error("Error fetching investments: " + error.message);
    }
};

// Update investment
export const updateInvestment = async (investmentId, updateData) => {
    try {
        const investment = await Investment.findByIdAndUpdate(
            investmentId,
            updateData,
            { new: true }
        )
        .populate('user', 'fullName email phone refCode')
        .populate('plan', 'name amount dailyEarning');
        
        if (!investment) {
            throw new Error("Investment not found");
        }
        
        return investment;
    } catch (error) {
        throw new Error("Error updating investment: " + error.message);
    }
};

// Get plan by ID
export const getPlanById = async (planId) => {
    try {
        return await Plan.findById(planId);
    } catch (error) {
        throw new Error("Error fetching plan: " + error.message);
    }
};

// Get all plans
export const getAllPlans = async () => {
    try {
        return await Plan.find({}).sort({ amount: 1 });
    } catch (error) {
        throw new Error("Error fetching plans: " + error.message);
    }
};

// Get user by ID (for bonus distribution)
export const getUserById = async (userId) => {
    try {
        return await User.findById(userId);
    } catch (error) {
        throw new Error("Error fetching user: " + error.message);
    }
};

