/**
 * Earnings Calculator for Dreams Life New Plan
 * Calculates daily ROI and referral earnings based on investment packages
 */

// Investment packages mapping
const PACKAGES = {
  5: { amount: 5, dailyROI: 0.3, level1: 0.033, level2: 0.008, level3: 0.003, level4: 0.0005 },
  10: { amount: 10, dailyROI: 0.6, level1: 0.066, level2: 0.016, level3: 0.009, level4: 0.001 },
  20: { amount: 20, dailyROI: 1.2, level1: 0.132, level2: 0.032, level3: 0.018, level4: 0.004 },
  40: { amount: 40, dailyROI: 2.4, level1: 0.264, level2: 0.064, level3: 0.036, level4: 0.008 },
  80: { amount: 80, dailyROI: 4.8, level1: 0.52, level2: 0.128, level3: 0.072, level4: 0.016 },
  160: { amount: 160, dailyROI: 9.6, level1: 1.056, level2: 0.256, level3: 0.144, level4: 0.032 },
  320: { amount: 320, dailyROI: 19.2, level1: 2.112, level2: 0.512, level3: 0.288, level4: 0.064 },
  640: { amount: 640, dailyROI: 38.4, level1: 4.224, level2: 1.024, level3: 0.576, level4: 0.128 },
  1280: { amount: 1280, dailyROI: 76.8, level1: 8.448, level2: 2.008, level3: 1.152, level4: 0.256 },
  2560: { amount: 2560, dailyROI: 153.6, level1: 16.896, level2: 4.0164, level3: 2.304, level4: 0.512 }
};

/**
 * Get earnings configuration for an investment amount
 * @param {number} investmentAmount - The investment amount
 * @returns {object} Earnings configuration or null if package not found
 */
export const getEarningsForPackage = (investmentAmount) => {
  // Find the closest matching package
  const packageKey = Object.keys(PACKAGES).find(key => 
    Math.abs(parseFloat(key) - investmentAmount) < 0.01
  );
  
  if (packageKey) {
    return PACKAGES[packageKey];
  }
  
  // If exact match not found, calculate based on percentage
  // Daily ROI = 6% of investment
  const dailyROI = investmentAmount * 0.06;
  // Level 1 = 11% of daily ROI
  const level1 = dailyROI * 0.11;
  
  // For levels 2-4, use proportional calculation based on $5 package ratios
  const basePackage = PACKAGES[5];
  const ratio = investmentAmount / 5;
  
  return {
    amount: investmentAmount,
    dailyROI: parseFloat(dailyROI.toFixed(2)),
    level1: parseFloat(level1.toFixed(3)),
    level2: parseFloat((basePackage.level2 * ratio).toFixed(4)),
    level3: parseFloat((basePackage.level3 * ratio).toFixed(4)),
    level4: parseFloat((basePackage.level4 * ratio).toFixed(4))
  };
};

/**
 * Calculate daily ROI (6% of investment)
 * @param {number} investmentAmount - The investment amount
 * @returns {number} Daily ROI amount
 */
export const calculateDailyROI = (investmentAmount) => {
  const earnings = getEarningsForPackage(investmentAmount);
  return earnings.dailyROI;
};

/**
 * Calculate Level 1 (Direct) earning (11% of joinee's daily profit)
 * @param {number} joineeDailyProfit - The joinee's daily profit
 * @returns {number} Level 1 earning amount
 */
export const calculateLevel1Earning = (joineeDailyProfit) => {
  return parseFloat((joineeDailyProfit * 0.11).toFixed(3));
};

/**
 * Get Level 2-4 earnings for an investment amount
 * @param {number} investmentAmount - The investment amount
 * @param {number} level - The level (2, 3, or 4)
 * @returns {number} Level earning amount
 */
export const getLevelEarning = (investmentAmount, level) => {
  const earnings = getEarningsForPackage(investmentAmount);
  const levelKey = `level${level}`;
  return earnings[levelKey] || 0;
};

/**
 * Get all available packages
 * @returns {array} Array of package configurations
 */
export const getAllPackages = () => {
  return Object.values(PACKAGES);
};

export default {
  getEarningsForPackage,
  calculateDailyROI,
  calculateLevel1Earning,
  getLevelEarning,
  getAllPackages
};

