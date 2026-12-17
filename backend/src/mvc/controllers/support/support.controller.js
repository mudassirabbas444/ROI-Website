import {
    createSupportService,
    getMySupportService,
    getAllSupportService,
    getSupportByIdService,
    respondToSupportService,
    updateSupportStatusService,
    deleteSupportService,
    getSupportStatsService
} from "../../services/support/index.js";

// Create support ticket (user)
export const createSupportController = async (req, res) => {
    try {
        const result = await createSupportService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Create support controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Get user's support tickets
export const getMySupportController = async (req, res) => {
    try {
        const result = await getMySupportService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Get my support controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Get all support tickets (admin)
export const getAllSupportController = async (req, res) => {
    try {
        const result = await getAllSupportService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Get all support controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Get support ticket by ID
export const getSupportByIdController = async (req, res) => {
    try {
        const result = await getSupportByIdService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Get support by ID controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Respond to support ticket (admin)
export const respondToSupportController = async (req, res) => {
    try {
        const result = await respondToSupportService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Respond to support controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Update support ticket status (admin)
export const updateSupportStatusController = async (req, res) => {
    try {
        const result = await updateSupportStatusService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Update support status controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Delete support ticket (admin)
export const deleteSupportController = async (req, res) => {
    try {
        const result = await deleteSupportService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Delete support controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Get support statistics (admin)
export const getSupportStatsController = async (req, res) => {
    try {
        const result = await getSupportStatsService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Get support stats controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

export default {
    createSupportController,
    getMySupportController,
    getAllSupportController,
    getSupportByIdController,
    respondToSupportController,
    updateSupportStatusController,
    deleteSupportController,
    getSupportStatsController
};

