import { processDailyROI } from '../../../jobs/dailyRoi.js';
import { processWeeklySalaries } from '../../../jobs/weeklyCron.js';

// Test daily ROI job (admin only)
export const testDailyROIController = async (req, res) => {
    try {
        console.log('Manual Daily ROI test triggered by admin');
        
        const result = await processDailyROI();
        
        res.status(200).json({
            success: true,
            message: 'Daily ROI job executed successfully',
            result
        });
    } catch (error) {
        console.error('Test daily ROI error:', error);
        res.status(500).json({
            success: false,
            message: 'Error executing daily ROI job',
            error: error.message
        });
    }
};

// Test weekly salary job (admin only)
export const testWeeklySalaryController = async (req, res) => {
    try {
        console.log('Manual Weekly Salary test triggered by admin');
        
        const result = await processWeeklySalaries();
        
        res.status(200).json({
            success: true,
            message: 'Weekly salary job executed successfully',
            result
        });
    } catch (error) {
        console.error('Test weekly salary error:', error);
        res.status(500).json({
            success: false,
            message: 'Error executing weekly salary job',
            error: error.message
        });
    }
};

export default {
    testDailyROIController,
    testWeeklySalaryController
};

