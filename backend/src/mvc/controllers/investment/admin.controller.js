import {
    getAllInvestmentsService,
    approveInvestmentService,
    rejectInvestmentService
} from "../../services/investment/index.js";

// Get all investments (admin)
export const getAllInvestmentsController = async (req, res) => {
    try {
        const result = await getAllInvestmentsService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Get all investments controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Approve investment (admin)
export const approveInvestmentController = async (req, res) => {
    try {
        const result = await approveInvestmentService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Approve investment controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Reject investment (admin)
export const rejectInvestmentController = async (req, res) => {
    try {
        const result = await rejectInvestmentService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Reject investment controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

export default {
    getAllInvestmentsController,
    approveInvestmentController,
    rejectInvestmentController
};

