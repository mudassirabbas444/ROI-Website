import { getAdminOverviewService, getUsersService, getUserEarningsService, getUserTeamService, resetUserPasswordService } from "../../services/admin/index.js";

// Get admin overview
export const getAdminOverviewController = async (req, res) => {
    try {
        const result = await getAdminOverviewService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Get admin overview controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Get all users with filters (admin only)
export const getUsersController = async (req, res) => {
    try {
        const result = await getUsersService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Get users controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Get user earning details (admin only)
export const getUserEarningsController = async (req, res) => {
    try {
        const result = await getUserEarningsService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Get user earnings controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Get user team data (admin only)
export const getUserTeamController = async (req, res) => {
    try {
        const result = await getUserTeamService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Get user team controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Reset user password (admin only)
export const resetUserPasswordController = async (req, res) => {
    try {
        const result = await resetUserPasswordService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Reset user password controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

export default {
    getAdminOverviewController,
    getUsersController,
    getUserEarningsController,
    getUserTeamController,
    resetUserPasswordController
};

