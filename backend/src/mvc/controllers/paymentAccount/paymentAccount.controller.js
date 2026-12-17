import { 
    getPaymentAccountsService,
    getAllPaymentAccountsService,
    createPaymentAccountService,
    updatePaymentAccountService,
    deletePaymentAccountService
} from "../../services/paymentAccount/index.js";

// Get all payment accounts (public)
export const getPaymentAccountsController = async (req, res) => {
    try {
        const result = await getPaymentAccountsService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Get payment accounts controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Get all payment accounts (admin - includes inactive)
export const getAllPaymentAccountsController = async (req, res) => {
    try {
        const result = await getAllPaymentAccountsService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Get all payment accounts controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Create payment account (admin)
export const createPaymentAccountController = async (req, res) => {
    try {
        const result = await createPaymentAccountService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Create payment account controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Update payment account (admin)
export const updatePaymentAccountController = async (req, res) => {
    try {
        const result = await updatePaymentAccountService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Update payment account controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Delete payment account (admin)
export const deletePaymentAccountController = async (req, res) => {
    try {
        const result = await deletePaymentAccountService(req);
        res.status(result.statusCode).json(result);
    } catch (error) {
        console.error('Delete payment account controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

export default {
    getPaymentAccountsController,
    getAllPaymentAccountsController,
    createPaymentAccountController,
    updatePaymentAccountController,
    deletePaymentAccountController
};

