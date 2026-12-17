import User from "../models/User.js";
import Investment from "../models/Investment.js";
import Withdrawal from "../models/Withdrawal.js";
import Earning from "../models/Earning.js";
import { countActiveMembers, hasActiveInvestment } from "../../utils/activeMemberCheck.js";

// Get user dashboard data
export const getUserDashboardData = async (userId) => {
    try {
        const user = await User.findById(userId)
            .select("totalInvestment totalEarnings availableBalance rank teamCount level1 level2 level3 level4");
        
        if (!user) {
            throw new Error("User not found");
        }

        // Get all team members from all levels
        const allTeamMembers = [
            ...(user.level1 || []),
            ...(user.level2 || []),
            ...(user.level3 || []),
            ...(user.level4 || [])
        ];

        // Count active members
        const activeTeamCount = await countActiveMembers(allTeamMembers);
        const inactiveTeamCount = allTeamMembers.length - activeTeamCount;

        // Get level counts from arrays
        const levelCounts = {
            level1: Array.isArray(user.level1) ? user.level1.length : 0,
            level2: Array.isArray(user.level2) ? user.level2.length : 0,
            level3: Array.isArray(user.level3) ? user.level3.length : 0,
            level4: Array.isArray(user.level4) ? user.level4.length : 0
        };

        return {
            totalInvestment: user.totalInvestment || 0,
            totalEarnings: user.totalEarnings || 0,
            availableBalance: user.availableBalance || 0,
            rank: user.rank || null,
            teamCount: user.teamCount || 0, // Total team count
            activeTeamCount, // Active team count
            inactiveTeamCount, // Inactive team count
            levelCounts
        };
    } catch (error) {
        throw new Error("Error fetching dashboard data: " + error.message);
    }
};

// Get user team data (4 levels) with active/inactive status
// Supports pagination per level: { level1: { page, limit }, level2: { page, limit }, ... }
export const getUserTeamData = async (userId, pagination = {}) => {
    try {
        const user = await User.findById(userId)
            .select('level1 level2 level3 level4');

        if (!user) {
            throw new Error("User not found");
        }

        // Helper function to batch check active status for multiple users
        const batchCheckActiveStatus = async (userIds) => {
            if (!userIds || userIds.length === 0) {
                return new Map();
            }
            
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            // Single batch query to get all active users
            const activeInvestments = await Investment.distinct('user', {
                user: { $in: userIds },
                status: "Approved",
                startDate: { $exists: true, $ne: null },
                $or: [
                    { endDate: { $gte: today } },
                    { endDate: null }
                ]
            });
            
            // Create a Set for O(1) lookup
            const activeUserIds = new Set(activeInvestments.map(id => id.toString()));
            
            // Return a Map for quick lookup
            const statusMap = new Map();
            userIds.forEach(id => {
                statusMap.set(id.toString(), activeUserIds.has(id.toString()));
            });
            
            return statusMap;
        };

        // Helper function to get paginated and active status for a level
        const getLevelData = async (levelArray, levelKey, levelNumber) => {
            const allMembers = levelArray || [];
            const totalCount = allMembers.length;
            
            // Get pagination params for this level
            const levelPagination = pagination[levelKey] || {};
            const page = parseInt(levelPagination.page) || 1;
            const limit = parseInt(levelPagination.limit) || 50;
            const skip = (page - 1) * limit;
            
            // Get paginated member IDs
            const paginatedMemberIds = allMembers.slice(skip, skip + limit);
            
            if (paginatedMemberIds.length === 0) {
                return {
                    members: [],
                    pagination: {
                        page,
                        limit,
                        total: totalCount,
                        pages: Math.ceil(totalCount / limit),
                        hasMore: false
                    }
                };
            }
            
            // Populate member details
            const populatedMembers = await User.find({
                _id: { $in: paginatedMemberIds }
            }).select('fullName email createdAt');
            
            // Batch check active status for all paginated members at once
            const memberIdsToCheck = populatedMembers.map(m => m._id);
            const activeStatusMap = await batchCheckActiveStatus(memberIdsToCheck);
            
            // Map members with active status
            const membersWithStatus = populatedMembers.map((member) => {
                const isActive = activeStatusMap.get(member._id.toString()) || false;
                return {
                    _id: member._id,
                    fullName: member.fullName || member.name || 'N/A',
                    email: member.email || 'N/A',
                    joinDate: member.createdAt,
                    createdAt: member.createdAt,
                    level: levelNumber,
                    isActive
                };
            });
            
            return {
                members: membersWithStatus,
                pagination: {
                    page,
                    limit,
                    total: totalCount,
                    pages: Math.ceil(totalCount / limit),
                    hasMore: skip + limit < totalCount
                }
            };
        };

        // Get all levels with pagination
        const [level1Data, level2Data, level3Data, level4Data] = await Promise.all([
            getLevelData(user.level1 || [], 'level1', 1),
            getLevelData(user.level2 || [], 'level2', 2),
            getLevelData(user.level3 || [], 'level3', 3),
            getLevelData(user.level4 || [], 'level4', 4)
        ]);

        // Calculate total counts (from all members, not just paginated)
        const totalMembers = (user.level1?.length || 0) + 
                            (user.level2?.length || 0) + 
                            (user.level3?.length || 0) + 
                            (user.level4?.length || 0);
        
        const allMemberIds = [
            ...(user.level1 || []),
            ...(user.level2 || []),
            ...(user.level3 || []),
            ...(user.level4 || [])
        ];
        
        // Calculate active/inactive counts per level (for ALL members, not just paginated)
        const [level1Active, level2Active, level3Active, level4Active] = await Promise.all([
            countActiveMembers(user.level1 || []),
            countActiveMembers(user.level2 || []),
            countActiveMembers(user.level3 || []),
            countActiveMembers(user.level4 || [])
        ]);
        
        const level1Total = (user.level1?.length || 0);
        const level2Total = (user.level2?.length || 0);
        const level3Total = (user.level3?.length || 0);
        const level4Total = (user.level4?.length || 0);
        
        // Calculate overall summary
        const activeMembers = await countActiveMembers(allMemberIds);
        const inactiveMembers = totalMembers - activeMembers;

        return {
            level1: level1Data.members,
            level2: level2Data.members,
            level3: level3Data.members,
            level4: level4Data.members,
            pagination: {
                level1: level1Data.pagination,
                level2: level2Data.pagination,
                level3: level3Data.pagination,
                level4: level4Data.pagination
            },
            levelStats: {
                level1: {
                    total: level1Total,
                    active: level1Active,
                    inactive: level1Total - level1Active
                },
                level2: {
                    total: level2Total,
                    active: level2Active,
                    inactive: level2Total - level2Active
                },
                level3: {
                    total: level3Total,
                    active: level3Active,
                    inactive: level3Total - level3Active
                },
                level4: {
                    total: level4Total,
                    active: level4Active,
                    inactive: level4Total - level4Active
                }
            },
            summary: {
                total: totalMembers,
                active: activeMembers,
                inactive: inactiveMembers
            }
        };
    } catch (error) {
        throw new Error("Error fetching team data: " + error.message);
    }
};

// Get admin overview data
export const getAdminOverviewData = async () => {
    try {
        // Total users
        const totalUsers = await User.countDocuments({ isActive: true });

        // Total investments (sum of all approved investments)
        const investments = await Investment.aggregate([
            { $match: { status: "Approved" } },
            { $group: { _id: null, total: { $sum: "$amount" } } }
        ]);
        const totalInvestments = investments[0]?.total || 0;

        // Total payouts (sum of all paid withdrawals)
        const withdrawals = await Withdrawal.aggregate([
            { $match: { status: "Paid" } },
            { $group: { _id: null, total: { $sum: "$amount" } } }
        ]);
        const totalPayouts = withdrawals[0]?.total || 0;

        // Pending investments count
        const pendingInvestments = await Investment.countDocuments({ status: "Pending" });

        // Pending withdrawals count
        const pendingWithdrawals = await Withdrawal.countDocuments({ status: "Pending" });

        // Total earnings distributed
        const earnings = await Earning.aggregate([
            { $group: { _id: null, total: { $sum: "$amount" } } }
        ]);
        const totalEarnings = earnings[0]?.total || 0;

        return {
            totalUsers,
            totalInvestments,
            totalPayouts,
            pendingInvestments,
            pendingWithdrawals,
            totalEarnings
        };
    } catch (error) {
        throw new Error("Error fetching admin overview: " + error.message);
    }
};

