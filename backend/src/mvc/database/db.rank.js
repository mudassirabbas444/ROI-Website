import Rank from "../models/Rank.js";

// Get all ranks
export const getAllRanks = async () => {
    try {
        return await Rank.find({}).sort({ teamSize: 1 });
    } catch (error) {
        throw new Error("Error fetching ranks: " + error.message);
    }
};

// Get rank by ID
export const getRankById = async (rankId) => {
    try {
        return await Rank.findById(rankId);
    } catch (error) {
        throw new Error("Error fetching rank: " + error.message);
    }
};

// Create rank
export const createRank = async (rankData) => {
    try {
        const rank = new Rank(rankData);
        return await rank.save();
    } catch (error) {
        throw new Error("Error creating rank: " + error.message);
    }
};

// Update rank
export const updateRank = async (rankId, rankData) => {
    try {
        return await Rank.findByIdAndUpdate(rankId, rankData, { new: true, runValidators: true });
    } catch (error) {
        throw new Error("Error updating rank: " + error.message);
    }
};

// Delete rank
export const deleteRank = async (rankId) => {
    try {
        return await Rank.findByIdAndDelete(rankId);
    } catch (error) {
        throw new Error("Error deleting rank: " + error.message);
    }
};

