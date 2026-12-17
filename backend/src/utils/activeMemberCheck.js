import Investment from "../mvc/models/Investment.js";

/**
 * Check if a user has active investments
 * A user is considered active if they have at least one investment that is:
 * - Status: "Approved"
 * - endDate is in the future (or null)
 * - startDate is set
 */
export const hasActiveInvestment = async (userId) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const activeInvestment = await Investment.findOne({
            user: userId,
            status: "Approved",
            startDate: { $exists: true, $ne: null },
            $or: [
                { endDate: { $gte: today } },
                { endDate: null }
            ]
        });

        return !!activeInvestment;
    } catch (error) {
        console.error(`Error checking active investment for user ${userId}:`, error);
        return false;
    }
};

/**
 * Count active members from a list of user IDs
 * Active members are those with at least one active investment
 */
export const countActiveMembers = async (userIds) => {
    try {
        if (!userIds || userIds.length === 0) {
            return 0;
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Get all users with active investments
        const activeInvestments = await Investment.distinct('user', {
            user: { $in: userIds },
            status: "Approved",
            startDate: { $exists: true, $ne: null },
            $or: [
                { endDate: { $gte: today } },
                { endDate: null }
            ]
        });

        // Count unique active users
        const activeUserIds = [...new Set(activeInvestments.map(id => id.toString()))];
        return activeUserIds.length;
    } catch (error) {
        console.error('Error counting active members:', error);
        return 0;
    }
};

export default {
    hasActiveInvestment,
    countActiveMembers
};

