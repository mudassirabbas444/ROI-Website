import rankServices from "../../services/admin/rank-services.js";
import { seedRanks } from "../../../utils/seedRanks.js";

// Get all ranks (admin)
export const getRanksController = async (req, res) => {
    try {
        const result = await rankServices.getRanksService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Get ranks controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Create rank (admin)
export const createRankController = async (req, res) => {
    try {
        const result = await rankServices.createRankService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Create rank controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Update rank (admin)
export const updateRankController = async (req, res) => {
    try {
        const result = await rankServices.updateRankService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Update rank controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Delete rank (admin)
export const deleteRankController = async (req, res) => {
    try {
        const result = await rankServices.deleteRankService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Delete rank controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Seed ranks (admin)
export const seedRanksController = async (req, res) => {
    try {
        const result = await seedRanks();
        if (result.success) {
            res.status(200).json({
                success: true,
                message: result.message,
                statusCode: 200
            });
        } else {
            res.status(500).json({
                success: false,
                message: result.error || 'Failed to seed ranks',
                statusCode: 500
            });
        }
    } catch (error) {
        console.error('Seed ranks controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

export default {
    getRanksController,
    createRankController,
    updateRankController,
    deleteRankController,
    seedRanksController
};
