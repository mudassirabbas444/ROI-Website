import {
    getDashboardService,
    getEarningsService,
    getTeamService,
    getReferralInfoService,
    getDailyEarningsService
} from "../../services/dashboard/index.js";

// Get user dashboard summary
export const getDashboardController = async (req, res) => {
    try {
        const result = await getDashboardService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Get dashboard controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Get user earnings (paginated)
export const getEarningsController = async (req, res) => {
    try {
        const result = await getEarningsService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Get earnings controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Get user team data (4 levels)
export const getTeamController = async (req, res) => {
    try {
        const result = await getTeamService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Get team controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Get user referral code and link
export const getReferralInfoController = async (req, res) => {
    try {
        const result = await getReferralInfoService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Get referral info controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Get daily earnings records
export const getDailyEarningsController = async (req, res) => {
    try {
        const result = await getDailyEarningsService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Get daily earnings controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

export default {
    getDashboardController,
    getEarningsController,
    getTeamController,
    getReferralInfoController,
    getDailyEarningsController
};

