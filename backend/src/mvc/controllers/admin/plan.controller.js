import planServices from "../../services/admin/plan-services.js";

// Get all plans (admin)
export const getPlansController = async (req, res) => {
    try {
        const result = await planServices.getPlansService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Get plans controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Create plan (admin)
export const createPlanController = async (req, res) => {
    try {
        const result = await planServices.createPlanService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Create plan controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Update plan (admin)
export const updatePlanController = async (req, res) => {
    try {
        const result = await planServices.updatePlanService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Update plan controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Delete plan (admin)
export const deletePlanController = async (req, res) => {
    try {
        const result = await planServices.deletePlanService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Delete plan controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

export default {
    getPlansController,
    createPlanController,
    updatePlanController,
    deletePlanController
};

