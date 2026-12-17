import Plan from "../models/Plan.js";

// Get all plans
export const getAllPlans = async () => {
    try {
        return await Plan.find({}).sort({ amount: 1 });
    } catch (error) {
        throw new Error("Error fetching plans: " + error.message);
    }
};

// Get plan by ID
export const getPlanById = async (planId) => {
    try {
        return await Plan.findById(planId);
    } catch (error) {
        throw new Error("Error fetching plan: " + error.message);
    }
};

// Create plan
export const createPlan = async (planData) => {
    try {
        const plan = new Plan(planData);
        return await plan.save();
    } catch (error) {
        throw new Error("Error creating plan: " + error.message);
    }
};

// Update plan
export const updatePlan = async (planId, planData) => {
    try {
        return await Plan.findByIdAndUpdate(planId, planData, { new: true, runValidators: true });
    } catch (error) {
        throw new Error("Error updating plan: " + error.message);
    }
};

// Delete plan
export const deletePlan = async (planId) => {
    try {
        return await Plan.findByIdAndDelete(planId);
    } catch (error) {
        throw new Error("Error deleting plan: " + error.message);
    }
};

