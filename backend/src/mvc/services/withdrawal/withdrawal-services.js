import {
    createWithdrawal,
    getWithdrawalsByUser,
    getAllWithdrawals,
    getWithdrawalById,
    updateWithdrawal,
    getUserById,
    hasRecentWithdrawal
} from "../../database/db.withdrawal.js";
import { findUserByIdAndUpdate } from "../../database/db.user.js";
import { getPaymentAccountById } from "../../database/db.paymentAccount.js";
import mongoose from "mongoose";

// Create withdrawal request (user side)
const createWithdrawalService = async (req) => {
    try {
        const userId = req.user?.id;
        const { amount, method, accountDetails } = req.body;

        if (!userId) {
            return {
                success: false,
                message: "User not authenticated",
                statusCode: 401
            };
        }

        if (!amount || !method || !accountDetails) {
            return {
                success: false,
                message: "Amount, method, and account details are required",
                statusCode: 400
            };
        }

        const withdrawalAmount = parseFloat(amount);
        
        if (isNaN(withdrawalAmount) || withdrawalAmount <= 0) {
            return {
                success: false,
                message: "Invalid withdrawal amount",
                statusCode: 400
            };
        }

        // Check if method is a payment account ID (MongoDB ObjectId)
        let paymentAccount = null;
        let methodName = method;
        
        if (mongoose.Types.ObjectId.isValid(method)) {
            paymentAccount = await getPaymentAccountById(method);
            if (paymentAccount && paymentAccount.isActive) {
                methodName = `${paymentAccount.name} (${paymentAccount.type})`;
                
                // Validate against payment account limits
                const minLimit = paymentAccount.minLimit || 1;
                const maxLimit = paymentAccount.maxLimit;
                
                if (withdrawalAmount < minLimit) {
                    return {
                        success: false,
                        message: `Minimum withdrawal amount for this payment method is $${minLimit.toFixed(2)}`,
                        statusCode: 400
                    };
                }
                
                if (maxLimit && withdrawalAmount > maxLimit) {
                    return {
                        success: false,
                        message: `Maximum withdrawal amount for this payment method is $${maxLimit.toFixed(2)}`,
                        statusCode: 400
                    };
                }
            } else if (paymentAccount && !paymentAccount.isActive) {
                return {
                    success: false,
                    message: "Selected payment method is not available",
                    statusCode: 400
                };
            }
        } else {
            // Fallback to default minimum if method is not a valid ObjectId
            const MIN_WITHDRAWAL_AMOUNT = 1;
            if (withdrawalAmount < MIN_WITHDRAWAL_AMOUNT) {
                return {
                    success: false,
                    message: `Minimum withdrawal amount is $${MIN_WITHDRAWAL_AMOUNT}`,
                    statusCode: 400
                };
            }
        }

        // Get user to check available balance
        const user = await getUserById(userId);
        if (!user) {
            return {
                success: false,
                message: "User not found",
                statusCode: 404
            };
        }

        // Check if user has sufficient balance
        if (user.availableBalance < withdrawalAmount) {
            return {
                success: false,
                message: "Insufficient balance",
                statusCode: 400
            };
        }

        // Check if user has made a withdrawal in the last 24 hours
        const hasRecent = await hasRecentWithdrawal(userId);
        if (hasRecent) {
            return {
                success: false,
                message: "You can only request one withdrawal per 24 hours. Please wait before making another request.",
                statusCode: 400
            };
        }

        // Check if it's Sunday
        const currentDate = new Date();
        const dayOfWeek = currentDate.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
        if (dayOfWeek === 0) {
            return {
                success: false,
                message: "Withdrawals are not allowed on Sundays. Please try again on Monday.",
                statusCode: 400
            };
        }

        // Check withdrawal time (9 AM to 12 AM)
        const currentHour = currentDate.getHours();
        const currentMinute = currentDate.getMinutes();
        const currentTimeInMinutes = currentHour * 60 + currentMinute;
        const startTimeInMinutes = 9 * 60; // 9 AM = 540 minutes
        const endTimeInMinutes = 24 * 60; // 12 AM (midnight) = 1440 minutes

        if (currentTimeInMinutes < startTimeInMinutes) {
            return {
                success: false,
                message: "Withdrawals are only allowed from 9 AM to 12 AM (midnight). Please try again after 9 AM.",
                statusCode: 400
            };
        }

        // Deduct balance from user
        await findUserByIdAndUpdate(userId, {
            $inc: { availableBalance: -withdrawalAmount }
        });

        // Create withdrawal request
        const withdrawal = await createWithdrawal({
            user: userId,
            amount: withdrawalAmount,
            method: methodName, // Store the formatted method name
            accountDetails,
            status: "Pending"
        });

        // Populate withdrawal data
        const populatedWithdrawal = await getWithdrawalById(withdrawal._id);

        return {
            success: true,
            message: "Withdrawal request submitted successfully",
            statusCode: 201,
            withdrawal: populatedWithdrawal
        };
    } catch (error) {
        return {
            success: false,
            statusCode: 500,
            message: error.message
        };
    }
};

// Get user's withdrawals
const getMyWithdrawalsService = async (req) => {
    try {
        const userId = req.user?.id;
        const { status } = req.query;

        if (!userId) {
            return {
                success: false,
                message: "User not authenticated",
                statusCode: 401
            };
        }

        const withdrawals = await getWithdrawalsByUser(userId, { status });

        return {
            success: true,
            message: "Withdrawals fetched successfully",
            statusCode: 200,
            withdrawals
        };
    } catch (error) {
        return {
            success: false,
            statusCode: 500,
            message: error.message
        };
    }
};

// Get all withdrawals (admin)
const getAllWithdrawalsService = async (req) => {
    try {
        const { status, page, limit, userId } = req.query;

        const result = await getAllWithdrawals({
            status,
            userId,
            page,
            limit
        });

        return {
            success: true,
            message: "Withdrawals fetched successfully",
            statusCode: 200,
            data: result
        };
    } catch (error) {
        return {
            success: false,
            statusCode: 500,
            message: error.message
        };
    }
};

// Approve withdrawal and mark as Paid (admin)
const approveWithdrawalService = async (req) => {
    try {
        const { id } = req.params;
        const { adminNote } = req.body;

        const withdrawal = await getWithdrawalById(id);

        if (!withdrawal) {
            return {
                success: false,
                message: "Withdrawal not found",
                statusCode: 404
            };
        }

        if (withdrawal.status === "Paid") {
            return {
                success: false,
                message: "Withdrawal is already paid",
                statusCode: 400
            };
        }

        if (withdrawal.status === "Rejected") {
            return {
                success: false,
                message: "Cannot approve a rejected withdrawal",
                statusCode: 400
            };
        }

        // Upload receipt if provided
        let receiptUrl = null;
        if (req.file) {
            try {
                const { uploadImage } = await import("../../../services/uploadService.js");
                const uploadResult = await uploadImage(
                    req.file.buffer,
                    'withdrawal-receipts',
                    req.user?.id,
                    req.file.originalname
                );
                receiptUrl = uploadResult.url;
            } catch (uploadError) {
                console.error('Receipt upload error:', uploadError);
                return {
                    success: false,
                    message: `Failed to upload receipt: ${uploadError.message}`,
                    statusCode: 500
                };
            }
        }

        // Update withdrawal status to Paid
        const updateData = {
            status: "Paid",
            adminNote: adminNote || ""
        };
        
        if (receiptUrl) {
            updateData.receipt = receiptUrl;
        }

        const updatedWithdrawal = await updateWithdrawal(id, updateData);

        return {
            success: true,
            message: "Withdrawal marked as paid successfully",
            statusCode: 200,
            withdrawal: updatedWithdrawal
        };
    } catch (error) {
        return {
            success: false,
            statusCode: 500,
            message: error.message
        };
    }
};

// Reject withdrawal and refund balance (admin)
const rejectWithdrawalService = async (req) => {
    try {
        const { id } = req.params;
        const { adminNote } = req.body;

        const withdrawal = await getWithdrawalById(id);

        if (!withdrawal) {
            return {
                success: false,
                message: "Withdrawal not found",
                statusCode: 404
            };
        }

        if (withdrawal.status === "Paid") {
            return {
                success: false,
                message: "Cannot reject a paid withdrawal",
                statusCode: 400
            };
        }

        if (withdrawal.status === "Rejected") {
            return {
                success: false,
                message: "Withdrawal is already rejected",
                statusCode: 400
            };
        }

        // Refund the amount back to user's available balance
        await findUserByIdAndUpdate(withdrawal.user._id, {
            $inc: { availableBalance: withdrawal.amount }
        });

        // Update withdrawal status to Rejected
        const updatedWithdrawal = await updateWithdrawal(id, {
            status: "Rejected",
            adminNote: adminNote || ""
        });

        return {
            success: true,
            message: "Withdrawal rejected and amount refunded successfully",
            statusCode: 200,
            withdrawal: updatedWithdrawal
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
    createWithdrawalService,
    getMyWithdrawalsService,
    getAllWithdrawalsService,
    approveWithdrawalService,
    rejectWithdrawalService
};

