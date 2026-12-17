import PaymentAccount from "../models/PaymentAccount.js";

// Get all active payment accounts
export const getAllPaymentAccounts = async () => {
    try {
        return await PaymentAccount.find({ isActive: true })
            .sort({ displayOrder: 1, createdAt: 1 });
    } catch (error) {
        throw new Error("Error fetching payment accounts: " + error.message);
    }
};

// Get payment account by ID
export const getPaymentAccountById = async (accountId) => {
    try {
        return await PaymentAccount.findById(accountId);
    } catch (error) {
        throw new Error("Error fetching payment account: " + error.message);
    }
};

// Create payment account (admin)
export const createPaymentAccount = async (accountData) => {
    try {
        const account = new PaymentAccount(accountData);
        return await account.save();
    } catch (error) {
        throw new Error("Error creating payment account: " + error.message);
    }
};

// Update payment account (admin)
export const updatePaymentAccount = async (accountId, updateData) => {
    try {
        return await PaymentAccount.findByIdAndUpdate(
            accountId,
            updateData,
            { new: true }
        );
    } catch (error) {
        throw new Error("Error updating payment account: " + error.message);
    }
};

// Delete payment account (admin)
export const deletePaymentAccount = async (accountId) => {
    try {
        return await PaymentAccount.findByIdAndDelete(accountId);
    } catch (error) {
        throw new Error("Error deleting payment account: " + error.message);
    }
};

