import {
    createInvestmentService,
    reinvestService,
    getMyInvestmentsService,
    getAllPlansService
} from "../../services/investment/index.js";

// Create investment (user)
export const createInvestmentController = async (req, res) => {
    try {
        const result = await createInvestmentService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Create investment controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Get user's investments
export const getMyInvestmentsController = async (req, res) => {
    try {
        const result = await getMyInvestmentsService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Get my investments controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Get all plans
export const getAllPlansController = async (req, res) => {
    try {
        const result = await getAllPlansService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Get all plans controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Reinvest from available balance
export const reinvestController = async (req, res) => {
    try {
        const result = await reinvestService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Reinvest controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

export default {
    createInvestmentController,
    reinvestController,
    getMyInvestmentsController,
    getAllPlansController
};

