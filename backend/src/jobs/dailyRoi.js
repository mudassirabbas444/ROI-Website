import cron from 'node-cron';
import Investment from '../mvc/models/Investment.js';
import Plan from '../mvc/models/Plan.js';
import User from '../mvc/models/User.js';
import Earning from '../mvc/models/Earning.js';
import { createEarning } from '../mvc/database/db.earning.js';
import { updateInvestment } from '../mvc/database/db.investment.js';
import { findUserByIdAndUpdate } from '../mvc/database/db.user.js';
import { calculateDailyROI, calculateLevel1Earning, getLevelEarning } from '../utils/earningsCalculator.js';
import { hasActiveInvestment } from '../utils/activeMemberCheck.js';

/**
 * Process daily ROI for all approved investments
 * Credits investors and their uplines (levels 1-4) with daily earnings
 */
export const processDailyROI = async () => {
    console.log('=== Starting Daily ROI Process ===');
    const startTime = new Date();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    try {
        // Get all approved investments that are active (not expired)
        const investments = await Investment.find({
            status: 'Approved',
            startDate: { $lte: today },
            $or: [
                { endDate: { $gte: today } },
                { endDate: null }
            ]
        })
        .populate('user', 'fullName email refCode referredBy level1 level2 level3 level4')
        .populate('plan', 'name amount dailyEarning level1DailyShare level2DailyShare level3DailyShare level4DailyShare');

        console.log(`Found ${investments.length} approved investments to process`);

        let processedCount = 0;
        let roiCreditedCount = 0;
        let uplinePaymentsCount = 0;
        let errors = [];

        for (const investment of investments) {
            try {
                // Check if already credited today
                if (investment.lastCreditedAt) {
                    const lastCredited = new Date(investment.lastCreditedAt);
                    const lastCreditedDate = new Date(lastCredited);
                    lastCreditedDate.setHours(0, 0, 0, 0);
                    
                    if (lastCreditedDate.getTime() === today.getTime()) {
                        console.log(`Investment ${investment._id} already credited today, skipping...`);
                        continue;
                    }
                }

                const investor = investment.user;
                const plan = investment.plan;

                if (!investor || !plan) {
                    console.error(`Investment ${investment._id} missing user or plan data`);
                    continue;
                }

                // Step 1: Credit investor with daily ROI (6% of investment amount)
                const dailyROI = calculateDailyROI(investment.amount);
                let investorCredited = false;

                if (dailyROI > 0) {
                    // Create earning record for investor (ROI)
                    await createEarning({
                        user: investor._id,
                        sourceUser: null,
                        type: 'ROI',
                        amount: dailyROI,
                        description: `Daily ROI (6%) from ${plan.name} investment of $${investment.amount}`
                    });

                    // Update investment totalEarned
                    await updateInvestment(investment._id, {
                        $inc: { totalEarned: dailyROI },
                        lastCreditedAt: new Date()
                    });

                    investorCredited = true;
                    roiCreditedCount++;
                    console.log(`✓ Credited ${dailyROI} ROI to investor ${investor.fullName} (${investor.email})`);
                }

                // Step 2: Pay uplines ONLY if investor received ROI
                if (investorCredited && investor.referredBy) {
                    const uplinePayments = await distributeUplineDailyShares(
                        investor,
                        plan,
                        investment.amount,
                        investment._id,
                        dailyROI // Pass joinee's daily profit for Level 1 calculation
                    );
                    uplinePaymentsCount += uplinePayments;
                }

                processedCount++;
            } catch (error) {
                console.error(`Error processing investment ${investment._id}:`, error);
                errors.push({
                    investmentId: investment._id,
                    error: error.message
                });
            }
        }

        const endTime = new Date();
        const duration = (endTime - startTime) / 1000;

        console.log('=== Daily ROI Process Completed ===');
        console.log(`Processed: ${processedCount} investments`);
        console.log(`ROI Credited: ${roiCreditedCount} investors`);
        console.log(`Upline Payments: ${uplinePaymentsCount} total`);
        console.log(`Errors: ${errors.length}`);
        console.log(`Duration: ${duration}s`);

        return {
            success: true,
            processed: processedCount,
            roiCredited: roiCreditedCount,
            uplinePayments: uplinePaymentsCount,
            errors: errors.length,
            duration: `${duration}s`,
            timestamp: new Date().toISOString()
        };
    } catch (error) {
        console.error('Fatal error in daily ROI process:', error);
        return {
            success: false,
            error: error.message,
            timestamp: new Date().toISOString()
        };
    }
};

/**
 * Distribute daily shares to uplines (levels 1-4)
 * Only called if investor received ROI
 * 
 * New Plan Rules:
 * - Level 1 (Direct): 11% of joinee's daily profit
 * - Level 2-4: Based on investment package table
 */
const distributeUplineDailyShares = async (investor, plan, investmentAmount, investmentId, joineeDailyProfit) => {
    let paymentCount = 0;
    const uplines = [];
    let currentId = investor.referredBy;
    let level = 1;

    // Traverse up the referral chain (up to level 4)
    while (currentId && level <= 4) {
        const upline = await User.findById(currentId);
        if (!upline) break;

        uplines.push({ userId: currentId, level, user: upline });
        currentId = upline.referredBy;
        level++;
    }

    // Distribute daily shares based on new plan rules
    for (const { userId, level, user } of uplines) {
        try {
            // Check if upline has an active investment - only pay commission if they do
            const hasActive = await hasActiveInvestment(userId);
            if (!hasActive) {
                console.log(`  ✗ Skipped Level ${level} upline ${user.fullName} (${user.email}) - no active investment`);
                continue;
            }

            let dailyShare = 0;
            
            if (level === 1) {
                // Level 1: 11% of joinee's daily profit
                dailyShare = calculateLevel1Earning(joineeDailyProfit);
            } else {
                // Level 2-4: Based on investment package
                dailyShare = getLevelEarning(investmentAmount, level);
            }

            if (dailyShare > 0) {
                // Create earning record for upline
                await createEarning({
                    user: userId,
                    sourceUser: investor._id,
                    type: level === 1 ? 'Direct' : `Level${level}`,
                    amount: dailyShare,
                    description: level === 1 
                        ? `Direct earning (11% of ${investor.fullName}'s daily profit $${joineeDailyProfit}) from ${plan.name} investment`
                        : `Level ${level} earning from ${investor.fullName}'s ${plan.name} investment of $${investmentAmount}`
                });

                paymentCount++;
                console.log(`  ✓ Credited ${dailyShare} to Level ${level} upline ${user.fullName} (${user.email})`);
            }
        } catch (error) {
            console.error(`Error crediting Level ${level} upline ${userId}:`, error);
        }
    }

    return paymentCount;
};

/**
 * Schedule daily ROI job
 * Runs every day at 00:00 (midnight)
 */
export const scheduleDailyROI = () => {
    // Schedule to run daily at midnight (00:00)
    cron.schedule('0 0 * * *', async () => {
        console.log('Scheduled Daily ROI Job triggered at', new Date().toISOString());
        await processDailyROI();
    }, {
        scheduled: true,
        timezone: "UTC"
    });

    console.log('Daily ROI job scheduled to run daily at 00:00 UTC');
};

// Export for manual testing
export default {
    processDailyROI,
    scheduleDailyROI
};

