import { getAdminOverviewData } from "../../database/db.dashboard.js";
import { getAllUsers, getUserById, findUserByIdAndUpdate } from "../../database/db.user.js";
import { getEarningsByUser, getDailyEarningsRecords } from "../../database/db.earning.js";
import { getUserTeamData } from "../../database/db.dashboard.js";
import bcrypt from "bcryptjs";

// Get admin overview
const getAdminOverviewService = async (req) => {
    try {
        const overviewData = await getAdminOverviewData();

        return {
            success: true,
            message: "Admin overview fetched successfully",
            statusCode: 200,
            data: overviewData
        };
    } catch (error) {
        return {
            success: false,
            statusCode: 500,
            message: error.message
        };
    }
};

// Get all users with filters (admin only)
const getUsersService = async (req) => {
    try {
        const options = {
            page: req?.query?.page || 1,
            limit: req?.query?.limit || 20,
            search: req?.query?.search || '',
            sortBy: req?.query?.sortBy || 'createdAt',
            sortOrder: req?.query?.sortOrder || 'desc',
            minInvestment: req?.query?.minInvestment ? parseFloat(req.query.minInvestment) : null,
            maxInvestment: req?.query?.maxInvestment ? parseFloat(req.query.maxInvestment) : null,
            minEarnings: req?.query?.minEarnings ? parseFloat(req.query.minEarnings) : null,
            maxEarnings: req?.query?.maxEarnings ? parseFloat(req.query.maxEarnings) : null,
        };
        
        const result = await getAllUsers(options);
        
        return {
            success: true,
            message: "Users fetched successfully",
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

// Get user earning details (admin only)
const getUserEarningsService = async (req) => {
    try {
        const userId = req.params.id;
        const { page, limit, type, startDate, endDate } = req.query;
        
        if (!userId) {
            return {
                success: false,
                message: "User ID is required",
                statusCode: 400
            };
        }
        
        // Get paginated earnings
        const earningsResult = await getEarningsByUser(userId, {
            page: page || 1,
            limit: limit || 20,
            type
        });
        
        // Get daily earnings records
        const dailyEarningsResult = await getDailyEarningsRecords(userId, {
            startDate,
            endDate
        });
        
        return {
            success: true,
            message: "User earnings fetched successfully",
            statusCode: 200,
            data: {
                earnings: earningsResult,
                dailyEarnings: dailyEarningsResult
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

// Get user team data (admin only)
const getUserTeamService = async (req) => {
    try {
        const userId = req.params.id;
        
        if (!userId) {
            return {
                success: false,
                message: "User ID is required",
                statusCode: 400
            };
        }

        // Get user to find direct upline
        const user = await getUserById(userId);
        if (!user) {
            return {
                success: false,
                message: "User not found",
                statusCode: 404
            };
        }

        // Get direct upline
        let directUpline = null;
        if (user.referredBy) {
            directUpline = await getUserById(user.referredBy);
            if (directUpline) {
                directUpline = {
                    _id: directUpline._id,
                    fullName: directUpline.fullName,
                    email: directUpline.email,
                    refCode: directUpline.refCode,
                    phone: directUpline.phone
                };
            }
        }

        // Extract pagination parameters from query string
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

        // Get team data
        const teamData = await getUserTeamData(userId, pagination);
        
        return {
            success: true,
            message: "User team data fetched successfully",
            statusCode: 200,
            data: {
                directUpline,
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

// Reset user password (admin only)
const resetUserPasswordService = async (req) => {
    try {
        const userId = req.params.id;
        const { password } = req.body;

        if (!userId) {
            return {
                success: false,
                message: "User ID is required",
                statusCode: 400
            };
        }

        if (!password || typeof password !== "string") {
            return {
                success: false,
                message: "New password is required",
                statusCode: 400
            };
        }

        if (password.length < 6) {
            return {
                success: false,
                message: "Password must be at least 6 characters long",
                statusCode: 400
            };
        }

        const user = await getUserById(userId);
        if (!user) {
            return {
                success: false,
                message: "User not found",
                statusCode: 404
            };
        }

        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        await findUserByIdAndUpdate(userId, {
            password: hashedPassword,
            $unset: { resetPasswordToken: 1, resetPasswordExpires: 1 }
        });

        return {
            success: true,
            message: "User password reset successfully",
            statusCode: 200
        };
    } catch (error) {
        return {
            success: false,
            statusCode: 500,
            message: error.message
        };
    }
};

export default {
    getAdminOverviewService,
    getUsersService,
    getUserEarningsService,
    getUserTeamService,
    resetUserPasswordService
};

