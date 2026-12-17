import {
    createInvestment,
    getInvestmentsByUser,
    getAllInvestments,
    getInvestmentById,
    updateInvestment,
    getPlanById,
    getAllPlans
} from "../../database/db.investment.js";
import { createEarning } from "../../database/db.earning.js";
import { getUserById, findUserByIdAndUpdate } from "../../database/db.user.js";
import { uploadImage } from "../../../services/uploadService.js";
import { hasActiveInvestment } from "../../../utils/activeMemberCheck.js";

// Create investment (user side)
const createInvestmentService = async (req) => {
    try {
        const userId = req.user?.id;
        const { planId, amount } = req.body;

        if (!userId) {
            return {
                success: false,
                message: "User not authenticated",
                statusCode: 401
            };
        }

        if (!planId || !amount) {
            return {
                success: false,
                message: "Plan ID and amount are required",
                statusCode: 400
            };
        }

        // Validate plan exists
        const plan = await getPlanById(planId);
        if (!plan) {
            return {
                success: false,
                message: "Plan not found",
                statusCode: 404
            };
        }

        // Validate amount matches plan amount
        if (parseFloat(amount) !== plan.amount) {
            return {
                success: false,
                message: `Investment amount must be ${plan.amount}`,
                statusCode: 400
            };
        }

        // Upload receipt if provided
        let paymentProof = null;
        if (req.file) {
            try {
                const uploadResult = await uploadImage(
                    req.file.buffer,
                    'receipts',
                    userId,
                    req.file.originalname
                );
                paymentProof = uploadResult.url;
            } catch (uploadError) {
                return {
                    success: false,
                    message: `Failed to upload receipt: ${uploadError.message}`,
                    statusCode: 500
                };
            }
        }

        // Create investment
        const investment = await createInvestment({
            user: userId,
            plan: planId,
            amount: parseFloat(amount),
            paymentProof: paymentProof || "",
            status: "Pending"
        });

        // Populate investment data
        const populatedInvestment = await getInvestmentById(investment._id);

        return {
            success: true,
            message: "Investment created successfully. Waiting for admin approval.",
            statusCode: 201,
            investment: populatedInvestment
        };
    } catch (error) {
        return {
            success: false,
            statusCode: 500,
            message: error.message
        };
    }
};

// Get user's investments
const getMyInvestmentsService = async (req) => {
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

        const investments = await getInvestmentsByUser(userId, { status });

        return {
            success: true,
            message: "Investments fetched successfully",
            statusCode: 200,
            investments
        };
    } catch (error) {
        return {
            success: false,
            statusCode: 500,
            message: error.message
        };
    }
};

// Get all investments (admin)
const getAllInvestmentsService = async (req) => {
    try {
        const { status, page, limit, userId } = req.query;

        const result = await getAllInvestments({
            status,
            userId,
            page,
            limit
        });

        return {
            success: true,
            message: "Investments fetched successfully",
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

// Approve investment and distribute bonuses
const approveInvestmentService = async (req) => {
    try {
        const { id } = req.params;
        const investment = await getInvestmentById(id);

        if (!investment) {
            return {
                success: false,
                message: "Investment not found",
                statusCode: 404
            };
        }

        if (investment.status !== "Pending") {
            return {
                success: false,
                message: `Investment is already ${investment.status}`,
                statusCode: 400
            };
        }

        // Safely extract plan ID (handle both populated object and ObjectId)
        const planId = investment.plan?._id || investment.plan;
        if (!planId) {
            return {
                success: false,
                message: "Investment plan reference is missing",
                statusCode: 400
            };
        }

        // Get plan details
        const plan = await getPlanById(planId);
        if (!plan) {
            return {
                success: false,
                message: "Plan not found",
                statusCode: 404
            };
        }

        // Safely extract user ID (handle both populated object and ObjectId)
        const userId = investment.user?._id || investment.user;
        if (!userId) {
            return {
                success: false,
                message: "Investment user reference is missing",
                statusCode: 400
            };
        }

        // Get investor user
        const investor = await getUserById(userId);
        if (!investor) {
            return {
                success: false,
                message: "Investor not found",
                statusCode: 404
            };
        }

        // Calculate end date - Fixed 35 days duration
        const INVESTMENT_DURATION_DAYS = 35;
        const startDate = new Date();
        const endDate = new Date();
        endDate.setDate(endDate.getDate() + INVESTMENT_DURATION_DAYS);

        // Update investment status and dates
        const updatedInvestment = await updateInvestment(id, {
            status: "Approved",
            startDate,
            endDate,
            oneTimeBonusPaid: false
        });

        // Distribute one-time bonuses to uplines (Levels 1-4)
        if (!updatedInvestment.oneTimeBonusPaid && investor.referredBy) {
            await distributeReferralBonuses(investor, plan, investment.amount);
            
            // Mark bonus as paid
            await updateInvestment(id, { oneTimeBonusPaid: true });
        }

        // Update user's total investment
        await findUserByIdAndUpdate(investor._id, {
            $inc: { totalInvestment: investment.amount }
        });

        // Evaluate rank for investor (investment approval may affect team growth)
        try {
            const { evaluateRank } = await import("../../../utils/rankService.js");
            await evaluateRank(investor._id);
        } catch (error) {
            console.error(`Error evaluating rank for investor ${investor._id}:`, error);
            // Continue even if rank evaluation fails
        }

        return {
            success: true,
            message: "Investment approved successfully. Bonuses distributed.",
            statusCode: 200,
            investment: await getInvestmentById(id)
        };
    } catch (error) {
        return {
            success: false,
            statusCode: 500,
            message: error.message
        };
    }
};

// Reject investment (admin)
const rejectInvestmentService = async (req) => {
    try {
        const { id } = req.params;
        const investment = await getInvestmentById(id);

        if (!investment) {
            return {
                success: false,
                message: "Investment not found",
                statusCode: 404
            };
        }

        if (investment.status !== "Pending") {
            return {
                success: false,
                message: `Investment is already ${investment.status}`,
                statusCode: 400
            };
        }

        // Update investment status to Rejected
        const updatedInvestment = await updateInvestment(id, {
            status: "Rejected"
        });

        return {
            success: true,
            message: "Investment rejected successfully",
            statusCode: 200,
            investment: updatedInvestment
        };
    } catch (error) {
        return {
            success: false,
            statusCode: 500,
            message: error.message
        };
    }
};

// Distribute referral bonuses to uplines
const distributeReferralBonuses = async (investor, plan, investmentAmount) => {
    try {
        const uplines = [];
        let currentId = investor.referredBy;
        let level = 1;

        // Traverse up the referral chain (up to level 4)
        while (currentId && level <= 4) {
            const upline = await getUserById(currentId);
            if (!upline) break;

            uplines.push({ userId: currentId, level });
            currentId = upline.referredBy;
            level++;
        }

        // Distribute bonuses based on plan's level bonuses
        for (const { userId, level } of uplines) {
            // Check if upline has an active investment - only pay bonus if they do
            const hasActive = await hasActiveInvestment(userId);
            if (!hasActive) {
                console.log(`Skipped Level ${level} bonus for user ${userId} - no active investment`);
                continue;
            }

            const levelField = `level${level}Bonus`;
            const bonusAmount = plan[levelField] || 0;

            if (bonusAmount > 0) {
                // Create earning record
                await createEarning({
                    user: userId,
                    sourceUser: investor._id,
                    type: level === 1 ? "Direct" : `Level${level}`,
                    amount: bonusAmount,
                    description: `One-time bonus from ${investor.fullName}'s investment of ${investmentAmount}`
                });
            }
        }

        return uplines;
    } catch (error) {
        throw new Error("Error distributing bonuses: " + error.message);
    }
};

// Reinvest from available balance (auto-approved)
const reinvestService = async (req) => {
    try {
        const userId = req.user?.id;
        const { planId, amount } = req.body;

        if (!userId) {
            return {
                success: false,
                message: "User not authenticated",
                statusCode: 401
            };
        }

        if (!planId || !amount) {
            return {
                success: false,
                message: "Plan ID and amount are required",
                statusCode: 400
            };
        }

        // Validate plan exists
        const plan = await getPlanById(planId);
        if (!plan) {
            return {
                success: false,
                message: "Plan not found",
                statusCode: 404
            };
        }

        // Validate amount matches plan amount
        const investmentAmount = parseFloat(amount);
        if (investmentAmount !== plan.amount) {
            return {
                success: false,
                message: `Investment amount must be ${plan.amount}`,
                statusCode: 400
            };
        }

        // Get user and check available balance
        const user = await getUserById(userId);
        if (!user) {
            return {
                success: false,
                message: "User not found",
                statusCode: 404
            };
        }

        if (user.availableBalance < investmentAmount) {
            return {
                success: false,
                message: "Insufficient available balance",
                statusCode: 400
            };
        }

        // Deduct from available balance
        await findUserByIdAndUpdate(userId, {
            $inc: { availableBalance: -investmentAmount }
        });

        // Calculate end date - Fixed 35 days duration
        const INVESTMENT_DURATION_DAYS = 35;
        const startDate = new Date();
        const endDate = new Date();
        endDate.setDate(endDate.getDate() + INVESTMENT_DURATION_DAYS);

        // Create investment (auto-approved)
        const investment = await createInvestment({
            user: userId,
            plan: planId,
            amount: investmentAmount,
            paymentProof: "Reinvested from available balance",
            status: "Approved",
            startDate,
            endDate,
            oneTimeBonusPaid: false
        });

        // Distribute one-time bonuses to uplines (Levels 1-4)
        if (user.referredBy) {
            await distributeReferralBonuses(user, plan, investmentAmount);
            
            // Mark bonus as paid
            await updateInvestment(investment._id, { oneTimeBonusPaid: true });
        }

        // Update user's total investment
        await findUserByIdAndUpdate(userId, {
            $inc: { totalInvestment: investmentAmount }
        });

        // Evaluate rank for investor
        try {
            const { evaluateRank } = await import("../../../utils/rankService.js");
            await evaluateRank(userId);
        } catch (error) {
            console.error(`Error evaluating rank for investor ${userId}:`, error);
        }

        // Populate investment data
        const populatedInvestment = await getInvestmentById(investment._id);

        return {
            success: true,
            message: "Reinvestment successful. Investment auto-approved.",
            statusCode: 201,
            investment: populatedInvestment
        };
    } catch (error) {
        return {
            success: false,
            statusCode: 500,
            message: error.message
        };
    }
};

// Get all plans (user facing - hide expired offers)
const getAllPlansService = async (req) => {
    try {
        const plans = await getAllPlans();

        // Only return active plans/offers for users
        const now = new Date();
        const activePlans = plans.filter((plan) => {
            if (!plan.isOffer) return true;
            if (!plan.expiresAt) return true;
            return plan.expiresAt > now;
        });

        return {
            success: true,
            message: "Plans fetched successfully",
            statusCode: 200,
            plans: activePlans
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
    createInvestmentService,
    reinvestService,
    getMyInvestmentsService,
    getAllInvestmentsService,
    approveInvestmentService,
    rejectInvestmentService,
    getAllPlansService
};

