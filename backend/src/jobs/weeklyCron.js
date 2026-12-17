import cron from 'node-cron';
import mongoose from "mongoose";
import User from '../mvc/models/User.js';
import Rank from '../mvc/models/Rank.js';
import Earning from '../mvc/models/Earning.js';
import { createEarning } from '../mvc/database/db.earning.js';

/**
 * Process weekly salary payments for users with ranks that have weeklySalary > 0
 * Runs every Monday at 00:05 AM
 */
export const processWeeklySalaries = async () => {
    console.log('=== Starting Weekly Salary Process ===');
    const startTime = new Date();
    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    try {
        // Get all users with a rank
        const usersWithRank = await User.find({
            rank: { $ne: null },
            isActive: true
        });

        console.log(`Found ${usersWithRank.length} users with ranks to process`);

        let processedCount = 0;
        let paidCount = 0;
        let skippedCount = 0;
        let errors = [];

        for (const user of usersWithRank) {
            try {
                // Skip if salary was paid within last 7 days
                if (user.lastSalaryPaidAt) {
                    const lastPaid = new Date(user.lastSalaryPaidAt);
                    if (lastPaid >= sevenDaysAgo) {
                        console.log(`User ${user.fullName} (${user.email}) already paid within 7 days, skipping...`);
                        skippedCount++;
                        continue;
                    }
                }

                // Get rank details
                const rank = await Rank.findOne({ name: user.rank });
                if (!rank) {
                    console.error(`Rank ${user.rank} not found for user ${user._id}`);
                    continue;
                }

                // Check if rank has weekly salary
                if (rank.weeklySalary <= 0) {
                    skippedCount++;
                    continue;
                }

                // Process salary payment in transaction
                const session = await mongoose.startSession();
                session.startTransaction();

                try {
                    // Create earning record for weekly salary (with session)
                    await createEarning({
                        user: user._id,
                        sourceUser: null,
                        type: "RankReward",
                        amount: rank.weeklySalary,
                        description: `Weekly salary for ${rank.name}`
                    }, session);

                    // Update lastSalaryPaidAt (createEarning already updates balance and earnings)
                    await User.findByIdAndUpdate(
                        user._id,
                        {
                            lastSalaryPaidAt: new Date()
                        },
                        { session }
                    );

                    await session.commitTransaction();
                    paidCount++;
                    console.log(`✓ Paid ${rank.weeklySalary} weekly salary to ${user.fullName} (${user.email}) for rank ${rank.name}`);
                } catch (error) {
                    await session.abortTransaction();
                    throw error;
                } finally {
                    session.endSession();
                }

                processedCount++;
            } catch (error) {
                console.error(`Error processing weekly salary for user ${user._id}:`, error);
                errors.push({
                    userId: user._id,
                    userEmail: user.email,
                    error: error.message
                });
            }
        }

        const endTime = new Date();
        const duration = (endTime - startTime) / 1000;

        console.log('=== Weekly Salary Process Completed ===');
        console.log(`Processed: ${processedCount} users`);
        console.log(`Paid: ${paidCount} users`);
        console.log(`Skipped: ${skippedCount} users`);
        console.log(`Errors: ${errors.length}`);
        console.log(`Duration: ${duration}s`);

        return {
            success: true,
            processed: processedCount,
            paid: paidCount,
            skipped: skippedCount,
            errors: errors.length,
            errorDetails: errors,
            duration: `${duration}s`,
            timestamp: new Date().toISOString()
        };
    } catch (error) {
        console.error('Fatal error in weekly salary process:', error);
        return {
            success: false,
            error: error.message,
            timestamp: new Date().toISOString()
        };
    }
};

/**
 * Schedule weekly salary job
 * Runs every Monday at 00:05 AM UTC
 */
export const scheduleWeeklySalaries = () => {
    // Schedule to run every Monday at 00:05 AM
    cron.schedule('5 0 * * 1', async () => {
        console.log('Scheduled Weekly Salary Job triggered at', new Date().toISOString());
        await processWeeklySalaries();
    }, {
        scheduled: true,
        timezone: "UTC"
    });

    console.log('Weekly salary job scheduled to run every Monday at 00:05 UTC');
};

// Export for manual testing
export default {
    processWeeklySalaries,
    scheduleWeeklySalaries
};

