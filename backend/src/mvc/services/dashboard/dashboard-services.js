import { getUserDashboardData, getUserTeamData } from "../../database/db.dashboard.js";
import { getEarningsByUser, getDailyEarningsRecords } from "../../database/db.earning.js";
import User from "../../models/User.js";
import { env } from "../../../config/env.js";

// Get user dashboard summary
const getDashboardService = async (req) => {
    try {
        const userId = req.user?.id;

        if (!userId) {
            return {
                success: false,
                message: "User not authenticated",
                statusCode: 401
            };
        }

        const dashboardData = await getUserDashboardData(userId);

        return {
            success: true,
            message: "Dashboard data fetched successfully",
            statusCode: 200,
            data: dashboardData
        };
    } catch (error) {
        return {
            success: false,
            statusCode: 500,
            message: error.message
        };
    }
};

// Get user earnings (paginated)
const getEarningsService = async (req) => {
    try {
        const userId = req.user?.id;
        const { page, limit, type } = req.query;

        if (!userId) {
            return {
                success: false,
                message: "User not authenticated",
                statusCode: 401
            };
        }

        const result = await getEarningsByUser(userId, {
            page: page || 1,
            limit: limit || 20,
            type
        });

        return {
            success: true,
            message: "Earnings fetched successfully",
            statusCode: 200,
            data: result
        };
    } catch (error) {
        return {
            success: false,
            statusCode: 500,
            message: error.message
        };
    }
};

// Get user team data (4 levels) with pagination support
const getTeamService = async (req) => {
    try {
        const userId = req.user?.id;

        if (!userId) {
            return {
                success: false,
                message: "User not authenticated",
                statusCode: 401
            };
        }

        // Extract pagination parameters from query string
        // Format: ?level1_page=1&level1_limit=50&level2_page=1&level2_limit=50...
        const pagination = {};
        const levels = ['level1', 'level2', 'level3', 'level4'];
        
        levels.forEach(level => {
            const page = req.query[`${level}_page`];
            const limit = req.query[`${level}_limit`];
            if (page || limit) {
                pagination[level] = {
                    page: page ? parseInt(page) : 1,
                    limit: limit ? parseInt(limit) : 50
                };
            }
        });

        const teamData = await getUserTeamData(userId, pagination);

        return {
            success: true,
            message: "Team data fetched successfully",
            statusCode: 200,
            data: {
                level1: teamData.level1 || [],
                level2: teamData.level2 || [],
                level3: teamData.level3 || [],
                level4: teamData.level4 || [],
                pagination: teamData.pagination || {},
                levelStats: teamData.levelStats || {
                    level1: { total: 0, active: 0, inactive: 0 },
                    level2: { total: 0, active: 0, inactive: 0 },
                    level3: { total: 0, active: 0, inactive: 0 },
                    level4: { total: 0, active: 0, inactive: 0 }
                },
                summary: teamData.summary || {
                    total: 0,
                    active: 0,
                    inactive: 0
                }
            }
        };
    } catch (error) {
        return {
            success: false,
            statusCode: 500,
            message: error.message
        };
    }
};

// Get user referral code and generate referral link
const getReferralInfoService = async (req) => {
    try {
        const userId = req.user?.id;

        if (!userId) {
            return {
                success: false,
                message: "User not authenticated",
                statusCode: 401
            };
        }

        const user = await User.findById(userId).select('refCode fullName email');
        
        if (!user) {
            return {
                success: false,
                message: "User not found",
                statusCode: 404
            };
        }

        // Generate referral link with username and company name
        const frontendUrl = env.FRONTEND_URL || 'http://localhost:3000';
        // Encode username for URL (replace spaces with hyphens, remove special chars)
        const username = user.fullName.replace(/\s+/g, '-').replace(/[^a-zA-Z0-9-]/g, '').toLowerCase();
        const referralLink = `${frontendUrl}/register?ref=${user.refCode}&user=${username}`;

        return {
            success: true,
            message: "Referral information fetched successfully",
            statusCode: 200,
            data: {
                refCode: user.refCode,
                referralLink,
                shareText: `Join me on Dreams Life Traders! Use my referral code: ${user.refCode} or click: ${referralLink}`
            }
        };
    } catch (error) {
        return {
            success: false,
            statusCode: 500,
            message: error.message
        };
    }
};

// Get daily earnings records
const getDailyEarningsService = async (req) => {
    try {
        const userId = req.user?.id;
        const { startDate, endDate } = req.query;

        if (!userId) {
            return {
                success: false,
                message: "User not authenticated",
                statusCode: 401
            };
        }

        const result = await getDailyEarningsRecords(userId, {
            startDate,
            endDate
        });

        return {
            success: true,
            message: "Daily earnings records fetched successfully",
            statusCode: 200,
            data: result
        };
    } catch (error) {
        return {
            success: false,
            statusCode: 500,
            message: error.message
        };
    }
};

export {
    getDashboardService,
    getEarningsService,
    getTeamService,
    getReferralInfoService,
    getDailyEarningsService
};

export default {
    getDashboardService,
    getEarningsService,
    getTeamService,
    getReferralInfoService,
    getDailyEarningsService
};

