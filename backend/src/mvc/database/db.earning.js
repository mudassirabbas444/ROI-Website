import Earning from "../models/Earning.js";
import User from "../models/User.js";

// Create earning (with optional session for transactions)
export const createEarning = async (earningData, session = null) => {
    try {
        const earning = new Earning(earningData);
        const savedEarning = await earning.save({ session });
        
        // Update user's totalEarnings and availableBalance
        await User.findByIdAndUpdate(
            earningData.user,
            {
                $inc: {
                    totalEarnings: earningData.amount,
                    availableBalance: earningData.amount
                }
            },
            { session }
        );
        
        return savedEarning;
    } catch (error) {
        throw new Error("Error creating earning: " + error.message);
    }
};

// Get earnings by user
export const getEarningsByUser = async (userId, options = {}) => {
    try {
        const query = { user: userId };
        
        if (options.type) {
            query.type = options.type;
        }
        
        const page = parseInt(options.page) || 1;
        const limit = parseInt(options.limit) || 20;
        const skip = (page - 1) * limit;
        
        const earnings = await Earning.find(query)
            .populate('sourceUser', 'fullName email refCode')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);
        
        const total = await Earning.countDocuments(query);
        
        return {
            earnings,
            total,
            page,
            pages: Math.ceil(total / limit)
        };
    } catch (error) {
        throw new Error("Error fetching earnings: " + error.message);
    }
};

// Get daily earnings records grouped by date
export const getDailyEarningsRecords = async (userId, options = {}) => {
    try {
        const query = { user: userId };
        
        // Optional date range filter
        if (options.startDate || options.endDate) {
            query.createdAt = {};
            if (options.startDate) {
                query.createdAt.$gte = new Date(options.startDate);
            }
            if (options.endDate) {
                query.createdAt.$lte = new Date(options.endDate);
            }
        }
        
        const earnings = await Earning.find(query)
            .populate('sourceUser', 'fullName email refCode')
            .sort({ createdAt: -1 });
        
        // Group earnings by date
        const dailyRecords = {};
        
        earnings.forEach(earning => {
            const date = new Date(earning.createdAt);
            date.setHours(0, 0, 0, 0);
            const dateKey = date.toISOString().split('T')[0];
            
            if (!dailyRecords[dateKey]) {
                dailyRecords[dateKey] = {
                    date: dateKey,
                    totalEarnings: 0,
                    earnings: [],
                    breakdown: {
                        ROI: 0,
                        Direct: 0,
                        Level2: 0,
                        Level3: 0,
                        Level4: 0,
                        RankReward: 0
                    }
                };
            }
            
            dailyRecords[dateKey].totalEarnings += earning.amount;
            dailyRecords[dateKey].earnings.push(earning);
            dailyRecords[dateKey].breakdown[earning.type] = 
                (dailyRecords[dateKey].breakdown[earning.type] || 0) + earning.amount;
        });
        
        // Convert to array and sort by date (newest first)
        const records = Object.values(dailyRecords).sort((a, b) => 
            new Date(b.date) - new Date(a.date)
        );
        
        return {
            records,
            total: records.length
        };
    } catch (error) {
        throw new Error("Error fetching daily earnings records: " + error.message);
    }
};

