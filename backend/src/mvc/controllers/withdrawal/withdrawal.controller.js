import {
    createWithdrawalService,
    getMyWithdrawalsService
} from "../../services/withdrawal/index.js";

// Create withdrawal request (user)
export const createWithdrawalController = async (req, res) => {
    try {
        const result = await createWithdrawalService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Create withdrawal controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Get user's withdrawals
export const getMyWithdrawalsController = async (req, res) => {
    try {
        const result = await getMyWithdrawalsService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Get my withdrawals controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

export default {
    createWithdrawalController,
    getMyWithdrawalsController
};

