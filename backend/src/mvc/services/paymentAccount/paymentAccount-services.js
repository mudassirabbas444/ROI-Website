import { 
    getAllPaymentAccounts,
    getPaymentAccountById,
    createPaymentAccount,
    updatePaymentAccount,
    deletePaymentAccount
} from "../../database/db.paymentAccount.js";
import PaymentAccount from "../../models/PaymentAccount.js";

// Get all active payment accounts (public - for users)
const getPaymentAccountsService = async (req) => {
    try {
        const accounts = await getAllPaymentAccounts();

        return {
            success: true,
            message: "Payment accounts fetched successfully",
            statusCode: 200,
            accounts
        };
    } catch (error) {
        return {
            success: false,
            statusCode: 500,
            message: error.message
        };
    }
};

// Get all payment accounts (admin - includes inactive)
const getAllPaymentAccountsService = async (req) => {
    try {
        const accounts = await PaymentAccount.find()
            .sort({ displayOrder: 1, createdAt: 1 });

        return {
            success: true,
            message: "Payment accounts fetched successfully",
            statusCode: 200,
            accounts
        };
    } catch (error) {
        return {
            success: false,
            statusCode: 500,
            message: error.message
        };
    }
};

// Create payment account (admin)
const createPaymentAccountService = async (req) => {
    try {
        const { name, accountNumber, accountHolderName, type, isActive, displayOrder, minLimit, maxLimit } = req.body;

        if (!name || !accountNumber || !type) {
            return {
                success: false,
                message: "Name, account number, and type are required",
                statusCode: 400
            };
        }

        const account = await createPaymentAccount({
            name,
            accountNumber,
            accountHolderName: accountHolderName || "",
            type,
            isActive: isActive !== undefined ? isActive : true,
            displayOrder: displayOrder || 0,
            minLimit: minLimit !== undefined ? parseFloat(minLimit) : 1,
            maxLimit: maxLimit !== undefined && maxLimit !== null && maxLimit !== '' ? parseFloat(maxLimit) : null
        });

        return {
            success: true,
            message: "Payment account created successfully",
            statusCode: 201,
            account
        };
    } catch (error) {
        return {
            success: false,
            statusCode: 500,
            message: error.message
        };
    }
};

// Update payment account (admin)
const updatePaymentAccountService = async (req) => {
    try {
        const { id } = req.params;
        const { name, accountNumber, accountHolderName, type, isActive, displayOrder, minLimit, maxLimit } = req.body;

        if (!id) {
            return {
                success: false,
                message: "Account ID is required",
                statusCode: 400
            };
        }

        const existingAccount = await getPaymentAccountById(id);
        if (!existingAccount) {
            return {
                success: false,
                message: "Payment account not found",
                statusCode: 404
            };
        }

        const updateData = {};
        if (name !== undefined) updateData.name = name;
        if (accountNumber !== undefined) updateData.accountNumber = accountNumber;
        if (accountHolderName !== undefined) updateData.accountHolderName = accountHolderName;
        if (type !== undefined) updateData.type = type;
        if (isActive !== undefined) updateData.isActive = isActive;
        if (displayOrder !== undefined) updateData.displayOrder = displayOrder;
        if (minLimit !== undefined) updateData.minLimit = parseFloat(minLimit);
        if (maxLimit !== undefined) updateData.maxLimit = maxLimit !== null && maxLimit !== '' ? parseFloat(maxLimit) : null;

        const account = await updatePaymentAccount(id, updateData);

        return {
            success: true,
            message: "Payment account updated successfully",
            statusCode: 200,
            account
        };
    } catch (error) {
        return {
            success: false,
            statusCode: 500,
            message: error.message
        };
    }
};

// Delete payment account (admin)
const deletePaymentAccountService = async (req) => {
    try {
        const { id } = req.params;

        if (!id) {
            return {
                success: false,
                message: "Account ID is required",
                statusCode: 400
            };
        }

        const existingAccount = await getPaymentAccountById(id);
        if (!existingAccount) {
            return {
                success: false,
                message: "Payment account not found",
                statusCode: 404
            };
        }

        await deletePaymentAccount(id);

        return {
            success: true,
            message: "Payment account deleted successfully",
            statusCode: 200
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
    getPaymentAccountsService,
    getAllPaymentAccountsService,
    createPaymentAccountService,
    updatePaymentAccountService,
    deletePaymentAccountService
};

