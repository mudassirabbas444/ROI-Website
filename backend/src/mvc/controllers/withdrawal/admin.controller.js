import {
    getAllWithdrawalsService,
    approveWithdrawalService,
    rejectWithdrawalService
} from "../../services/withdrawal/index.js";

// Get all withdrawals (admin)
export const getAllWithdrawalsController = async (req, res) => {
    try {
        const result = await getAllWithdrawalsService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Get all withdrawals controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Approve withdrawal (admin)
export const approveWithdrawalController = async (req, res) => {
    try {
        const result = await approveWithdrawalService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Approve withdrawal controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Reject withdrawal (admin)
export const rejectWithdrawalController = async (req, res) => {
    try {
        const result = await rejectWithdrawalService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Reject withdrawal controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

export default {
    getAllWithdrawalsController,
    approveWithdrawalController,
    rejectWithdrawalController
};

