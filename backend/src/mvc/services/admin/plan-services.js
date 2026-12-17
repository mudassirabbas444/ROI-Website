import { getAllPlans, getPlanById, createPlan, updatePlan, deletePlan } from "../../database/db.plan.js";

// Get all plans (admin)
const getPlansService = async (req) => {
    try {
        const plans = await getAllPlans();
        return {
            success: true,
            message: "Plans fetched successfully",
            statusCode: 200,
            data: { plans }
        };
    } catch (error) {
        return {
            success: false,
            statusCode: 500,
            message: error.message
        };
    }
};

// Create plan (admin)
const createPlanService = async (req) => {
    try {
        const planData = req.body;
        const plan = await createPlan(planData);
        return {
            success: true,
            message: "Plan created successfully",
            statusCode: 201,
            data: { plan }
        };
    } catch (error) {
        return {
            success: false,
            statusCode: 500,
            message: error.message
        };
    }
};

// Update plan (admin)
const updatePlanService = async (req) => {
    try {
        const { id } = req.params;
        const planData = req.body;
        const plan = await updatePlan(id, planData);
        if (!plan) {
            return {
                success: false,
                message: "Plan not found",
                statusCode: 404
            };
        }
        return {
            success: true,
            message: "Plan updated successfully",
            statusCode: 200,
            data: { plan }
        };
    } catch (error) {
        return {
            success: false,
            statusCode: 500,
            message: error.message
        };
    }
};

// Delete plan (admin)
const deletePlanService = async (req) => {
    try {
        const { id } = req.params;
        const plan = await deletePlan(id);
        if (!plan) {
            return {
                success: false,
                message: "Plan not found",
                statusCode: 404
            };
        }
        return {
            success: true,
            message: "Plan deleted successfully",
            statusCode: 200,
            data: { plan }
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
    getPlansService,
    createPlanService,
    updatePlanService,
    deletePlanService
};

