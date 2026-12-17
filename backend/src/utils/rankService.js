import mongoose from "mongoose";
import User from "../mvc/models/User.js";
import Rank from "../mvc/models/Rank.js";
import Earning from "../mvc/models/Earning.js";
import { createEarning } from "../mvc/database/db.earning.js";
import { countActiveMembers } from "./activeMemberCheck.js";

/**
 * Get rank by name
 */
export const getRankByName = async (name) => {
    try {
        return await Rank.findOne({ name });
    } catch (error) {
        throw new Error("Error fetching rank by name: " + error.message);
    }
};

/**
 * Evaluate and update user rank based on active team members
 * Only counts members with active investments (not expired or no investment)
 * Uses Mongoose session for transaction safety
 */
export const evaluateRank = async (userId) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        // Fetch user with session
        const user = await User.findById(userId).session(session);
        if (!user) {
            throw new Error("User not found");
        }

        // Get all team members from all levels (level1-4)
        const allTeamMembers = [
            ...(user.level1 || []),
            ...(user.level2 || []),
            ...(user.level3 || []),
            ...(user.level4 || [])
        ];

        // Count only active members (those with active investments)
        const activeTeamCount = await countActiveMembers(allTeamMembers);

        // Fetch all ranks sorted by teamSize (ascending)
        const ranks = await Rank.find({}).sort({ teamSize: 1 }).session(session);

        if (ranks.length === 0) {
            console.log("No ranks found in database");
            await session.commitTransaction();
            return user;
        }

        // Determine the highest rank the user qualifies for based on ACTIVE team members
        let newRank = null;
        let newRankData = null;

        for (const rank of ranks) {
            if (activeTeamCount >= rank.teamSize) {
                newRank = rank.name;
                newRankData = rank;
            } else {
                break; // Since ranks are sorted, we can break here
            }
        }

        // If user qualifies for a rank and it's higher than current rank
        if (newRank && (!user.rank || shouldPromote(user.rank, newRank, ranks))) {
            const oldRank = user.rank;

            // Update user rank
            user.rank = newRank;
            await user.save({ session });

            // If this is a new rank (promotion), give reward
            if (oldRank !== newRank && newRankData.reward > 0) {
                // Create earning record for rank reward (with session)
                await createEarning({
                    user: user._id,
                    sourceUser: null,
                    type: "RankReward",
                    amount: newRankData.reward,
                    description: `Reward for achieving rank ${newRankData.name}`
                }, session);

                console.log(`✓ Promoted user ${user.fullName} (${user.email}) to rank ${newRank} with reward ${newRankData.reward}`);
            }

            await session.commitTransaction();
            
            // Refresh user data
            const updatedUser = await User.findById(userId);
            return updatedUser;
        }

        await session.commitTransaction();
        return user;
    } catch (error) {
        await session.abortTransaction();
        console.error("Error in evaluateRank:", error);
        throw new Error("Error evaluating rank: " + error.message);
    } finally {
        session.endSession();
    }
};

/**
 * Helper function to determine if user should be promoted
 * Compares rank names based on teamSize requirements
 */
const shouldPromote = (currentRankName, newRankName, ranks) => {
    if (!currentRankName) return true;

    const currentRank = ranks.find(r => r.name === currentRankName);
    const newRank = ranks.find(r => r.name === newRankName);

    if (!currentRank || !newRank) return false;

    // Promote if new rank requires higher teamSize
    return newRank.teamSize > currentRank.teamSize;
};

export default {
    evaluateRank,
    getRankByName
};

