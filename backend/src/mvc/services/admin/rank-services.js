import { getAllRanks, getRankById, createRank, updateRank, deleteRank } from "../../database/db.rank.js";

// Get all ranks (admin)
const getRanksService = async (req) => {
    try {
        const ranks = await getAllRanks();
        return {
            success: true,
            message: "Ranks fetched successfully",
            statusCode: 200,
            data: { ranks }
        };
    } catch (error) {
        return {
            success: false,
            statusCode: 500,
            message: error.message
        };
    }
};

// Create rank (admin)
const createRankService = async (req) => {
    try {
        const rankData = req.body;
        const rank = await createRank(rankData);
        return {
            success: true,
            message: "Rank created successfully",
            statusCode: 201,
            data: { rank }
        };
    } catch (error) {
        return {
            success: false,
            statusCode: 500,
            message: error.message
        };
    }
};

// Update rank (admin)
const updateRankService = async (req) => {
    try {
        const { id } = req.params;
        const rankData = req.body;
        const rank = await updateRank(id, rankData);
        if (!rank) {
            return {
                success: false,
                message: "Rank not found",
                statusCode: 404
            };
        }
        return {
            success: true,
            message: "Rank updated successfully",
            statusCode: 200,
            data: { rank }
        };
    } catch (error) {
        return {
            success: false,
            statusCode: 500,
            message: error.message
        };
    }
};

// Delete rank (admin)
const deleteRankService = async (req) => {
    try {
        const { id } = req.params;
        const rank = await deleteRank(id);
        if (!rank) {
            return {
                success: false,
                message: "Rank not found",
                statusCode: 404
            };
        }
        return {
            success: true,
            message: "Rank deleted successfully",
            statusCode: 200,
            data: { rank }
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
    getRanksService,
    createRankService,
    updateRankService,
    deleteRankService
};

