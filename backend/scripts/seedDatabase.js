// Load environment variables FIRST
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load .env file
dotenv.config({ path: join(__dirname, '../.env') });

// Import models
import mongoose from 'mongoose';
import Plan from '../src/mvc/models/Plan.js';
import Rank from '../src/mvc/models/Rank.js';
import User from '../src/mvc/models/User.js';
import Investment from '../src/mvc/models/Investment.js';
import Earning from '../src/mvc/models/Earning.js';
import Withdrawal from '../src/mvc/models/Withdrawal.js';
import { connectDB } from '../src/init/db.js';
import bcrypt from 'bcryptjs';
import { env } from '../src/config/env.js';

// Plans data from Dreams Life New Plan
const plansData = [
  {
    name: 'Plan 1',
    amount: 5,
    dailyEarning: 0.033,
    level1Bonus: 0.3,
    level1DailyShare: 0.033,
    level2Bonus: 0.2,
    level2DailyShare: 0.008,
    level3Bonus: 0.1,
    level3DailyShare: 0.003,
    level4Bonus: 0.05,
    level4DailyShare: 0.0005,
  },
  {
    name: 'Plan 2',
    amount: 10,
    dailyEarning: 0.066,
    level1Bonus: 0.6,
    level1DailyShare: 0.066,
    level2Bonus: 0.4,
    level2DailyShare: 0.016,
    level3Bonus: 0.3,
    level3DailyShare: 0.009,
    level4Bonus: 0.1,
    level4DailyShare: 0.001,
  },
  {
    name: 'Plan 3',
    amount: 20,
    dailyEarning: 0.132,
    level1Bonus: 1.2,
    level1DailyShare: 0.132,
    level2Bonus: 0.8,
    level2DailyShare: 0.032,
    level3Bonus: 0.6,
    level3DailyShare: 0.018,
    level4Bonus: 0.4,
    level4DailyShare: 0.004,
  },
  {
    name: 'Plan 4',
    amount: 40,
    dailyEarning: 0.264,
    level1Bonus: 2.4,
    level1DailyShare: 0.264,
    level2Bonus: 1.6,
    level2DailyShare: 0.064,
    level3Bonus: 1.2,
    level3DailyShare: 0.036,
    level4Bonus: 0.8,
    level4DailyShare: 0.008,
  },
  {
    name: 'Plan 5',
    amount: 80,
    dailyEarning: 0.52,
    level1Bonus: 4.8,
    level1DailyShare: 0.52,
    level2Bonus: 3.2,
    level2DailyShare: 0.128,
    level3Bonus: 2.4,
    level3DailyShare: 0.072,
    level4Bonus: 1.6,
    level4DailyShare: 0.016,
  },
  {
    name: 'Plan 6',
    amount: 160,
    dailyEarning: 1.056,
    level1Bonus: 9.6,
    level1DailyShare: 1.056,
    level2Bonus: 6.4,
    level2DailyShare: 0.256,
    level3Bonus: 4.8,
    level3DailyShare: 0.144,
    level4Bonus: 3.2,
    level4DailyShare: 0.032,
  },
  {
    name: 'Plan 7',
    amount: 320,
    dailyEarning: 2.112,
    level1Bonus: 19.2,
    level1DailyShare: 2.112,
    level2Bonus: 12.8,
    level2DailyShare: 0.512,
    level3Bonus: 9.6,
    level3DailyShare: 0.288,
    level4Bonus: 6.4,
    level4DailyShare: 0.064,
  },
  {
    name: 'Plan 8',
    amount: 640,
    dailyEarning: 4.224,
    level1Bonus: 38.4,
    level1DailyShare: 4.224,
    level2Bonus: 25.6,
    level2DailyShare: 1.024,
    level3Bonus: 19.2,
    level3DailyShare: 0.576,
    level4Bonus: 12.8,
    level4DailyShare: 0.128,
  },
  {
    name: 'Plan 9',
    amount: 1280,
    dailyEarning: 8.448,
    level1Bonus: 76.8,
    level1DailyShare: 8.448,
    level2Bonus: 50.2,
    level2DailyShare: 2.008,
    level3Bonus: 38.4,
    level3DailyShare: 1.152,
    level4Bonus: 25.6,
    level4DailyShare: 0.256,
  },
  {
    name: 'Plan 10',
    amount: 2560,
    dailyEarning: 16.896,
    level1Bonus: 153.6,
    level1DailyShare: 16.896,
    level2Bonus: 100.4,
    level2DailyShare: 4.0164,
    level3Bonus: 76.8,
    level3DailyShare: 2.304,
    level4Bonus: 51.2,
    level4DailyShare: 0.512,
  },
];

// Ranks data
const ranksData = [
  { name: 'Leader', reward: 5, teamSize: 15, weeklySalary: 0 },
  { name: 'Junior Leader', reward: 12, teamSize: 30, weeklySalary: 0 },
  { name: 'Team Leader', reward: 25, teamSize: 60, weeklySalary: 0 },
  { name: 'Area Leader', reward: 50, teamSize: 120, weeklySalary: 10 },
  { name: 'Manager', reward: 100, teamSize: 240, weeklySalary: 20 },
  { name: 'Senior Manager', reward: 200, teamSize: 480, weeklySalary: 40 },
  { name: 'Director', reward: 400, teamSize: 960, weeklySalary: 80 },
  { name: 'Senior Director', reward: 800, teamSize: 1920, weeklySalary: 160 },
  { name: 'Emerald', reward: 3400, teamSize: 7680, weeklySalary: 320 },
];

// Generate unique referral code
const generateRefCode = () => {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
};

// Seed Plans
const seedPlans = async () => {
  try {
    console.log('🌱 Seeding Plans...');
    
    // Clear existing plans
    await Plan.deleteMany({});
    console.log('   ✓ Cleared existing plans');
    
    // Insert plans
    const plans = await Plan.insertMany(plansData);
    console.log(`   ✓ Created ${plans.length} plans`);
    
    return plans;
  } catch (error) {
    console.error('   ✗ Error seeding plans:', error);
    throw error;
  }
};

// Seed Ranks
const seedRanks = async () => {
  try {
    console.log('🌱 Seeding Ranks...');
    
    // Clear existing ranks
    await Rank.deleteMany({});
    console.log('   ✓ Cleared existing ranks');
    
    // Insert ranks
    const ranks = await Rank.insertMany(ranksData);
    console.log(`   ✓ Created ${ranks.length} ranks`);
    
    return ranks;
  } catch (error) {
    console.error('   ✗ Error seeding ranks:', error);
    throw error;
  }
};

// Seed Users (5 users in referral tree)
const seedUsers = async () => {
  try {
    console.log('🌱 Seeding Users...');
    
    // Clear existing users (except admins)
    await User.deleteMany({ isAdmin: false });
    console.log('   ✓ Cleared existing non-admin users');
    
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    // Create users in a referral tree:
    // User1 (root) -> User2 -> User3 -> User4 -> User5
    
    // User 1 (Root - no referrer)
    const user1 = await User.create({
      fullName: 'Ahmed Ali',
      email: 'ahmed.ali@gmail.com',
      phone: '+923001234567',
      password: hashedPassword,
      walletInfo: 'Binance: ahmed_wallet',
      refCode: generateRefCode(),
      referredBy: null,
      level1: [],
      level2: [],
      level3: [],
      level4: [],
      totalInvestment: 0,
      totalEarnings: 0,
      availableBalance: 0,
      rank: null,
      teamCount: 0,
      isActive: true,
      isAdmin: false,
    });
    console.log('   ✓ Created User 1 (Root):', user1.email);
    
    // User 2 (referred by User 1)
    const user2 = await User.create({
      fullName: 'Fatima Khan',
      email: 'fatima.khan@gmail.com',
      phone: '+923001234568',
      password: hashedPassword,
      walletInfo: 'JazzCash: fatima_wallet',
      refCode: generateRefCode(),
      referredBy: user1._id,
      level1: [],
      level2: [],
      level3: [],
      level4: [],
      totalInvestment: 0,
      totalEarnings: 0,
      availableBalance: 0,
      rank: null,
      teamCount: 0,
      isActive: true,
      isAdmin: false,
    });
    
    // Update User 1's level1
    user1.level1.push(user2._id);
    user1.teamCount = 1;
    await user1.save();
    console.log('   ✓ Created User 2 (referred by User 1):', user2.email);
    
    // User 3 (referred by User 2)
    const user3 = await User.create({
      fullName: 'Muhammad Hassan',
      email: 'muhammad.hassan@gmail.com',
      phone: '+923001234569',
      password: hashedPassword,
      walletInfo: 'EasyPaisa: hassan_wallet',
      refCode: generateRefCode(),
      referredBy: user2._id,
      level1: [],
      level2: [],
      level3: [],
      level4: [],
      totalInvestment: 0,
      totalEarnings: 0,
      availableBalance: 0,
      rank: null,
      teamCount: 0,
      isActive: true,
      isAdmin: false,
    });
    
    // Update User 1's level2 and User 2's level1
    user1.level2.push(user3._id);
    user1.teamCount = 2;
    await user1.save();
    
    user2.level1.push(user3._id);
    user2.teamCount = 1;
    await user2.save();
    console.log('   ✓ Created User 3 (referred by User 2):', user3.email);
    
    // User 4 (referred by User 3)
    const user4 = await User.create({
      fullName: 'Ayesha Malik',
      email: 'ayesha.malik@gmail.com',
      phone: '+923001234570',
      password: hashedPassword,
      walletInfo: 'Bank: ayesha_wallet',
      refCode: generateRefCode(),
      referredBy: user3._id,
      level1: [],
      level2: [],
      level3: [],
      level4: [],
      totalInvestment: 0,
      totalEarnings: 0,
      availableBalance: 0,
      rank: null,
      teamCount: 0,
      isActive: true,
      isAdmin: false,
    });
    
    // Update referral chains
    user1.level3.push(user4._id);
    user1.teamCount = 3;
    await user1.save();
    
    user2.level2.push(user4._id);
    user2.teamCount = 2;
    await user2.save();
    
    user3.level1.push(user4._id);
    user3.teamCount = 1;
    await user3.save();
    console.log('   ✓ Created User 4 (referred by User 3):', user4.email);
    
    // User 5 (referred by User 4)
    const user5 = await User.create({
      fullName: 'Ali Raza',
      email: 'ali.raza@gmail.com',
      phone: '+923001234571',
      password: hashedPassword,
      walletInfo: 'Binance: ali_wallet',
      refCode: generateRefCode(),
      referredBy: user4._id,
      level1: [],
      level2: [],
      level3: [],
      level4: [],
      totalInvestment: 0,
      totalEarnings: 0,
      availableBalance: 0,
      rank: null,
      teamCount: 0,
      isActive: true,
      isAdmin: false,
    });
    
    // Update referral chains
    user1.level4.push(user5._id);
    user1.teamCount = 4;
    await user1.save();
    
    user2.level3.push(user5._id);
    user2.teamCount = 3;
    await user2.save();
    
    user3.level2.push(user5._id);
    user3.teamCount = 2;
    await user3.save();
    
    user4.level1.push(user5._id);
    user4.teamCount = 1;
    await user4.save();
    console.log('   ✓ Created User 5 (referred by User 4):', user5.email);
    
    // Create additional users for user1's team to qualify for ranks
    // User1 needs 15+ team members for Leader rank
    const pakistaniNames = [
      { fullName: 'Usman Sheikh', email: 'usman.sheikh@gmail.com' },
      { fullName: 'Zainab Ahmed', email: 'zainab.ahmed@gmail.com' },
      { fullName: 'Bilal Khan', email: 'bilal.khan@gmail.com' },
      { fullName: 'Hira Ali', email: 'hira.ali@gmail.com' },
      { fullName: 'Hamza Malik', email: 'hamza.malik@gmail.com' },
      { fullName: 'Sana Hassan', email: 'sana.hassan@gmail.com' },
      { fullName: 'Zain Raza', email: 'zain.raza@gmail.com' },
      { fullName: 'Maryam Khan', email: 'maryam.khan@gmail.com' },
      { fullName: 'Omar Sheikh', email: 'omar.sheikh@gmail.com' },
      { fullName: 'Aisha Malik', email: 'aisha.malik@gmail.com' },
      { fullName: 'Hassan Ali', email: 'hassan.ali@gmail.com' },
      { fullName: 'Nida Ahmed', email: 'nida.ahmed@gmail.com' },
      { fullName: 'Tariq Khan', email: 'tariq.khan@gmail.com' },
    ];
    
    const additionalUsers = [];
    for (let i = 6; i <= 18; i++) {
      // Alternate between referring to user2 and user3 to build team
      const referrer = i % 2 === 0 ? user2 : user3;
      const nameIndex = i - 6;
      const nameData = pakistaniNames[nameIndex] || { 
        fullName: `User ${i}`, 
        email: `user${i}@gmail.com` 
      };
      
      const newUser = await User.create({
        fullName: nameData.fullName,
        email: nameData.email,
        phone: `+9230012345${String(i).padStart(2, '0')}`,
        password: hashedPassword,
        walletInfo: `Wallet: ${nameData.fullName.toLowerCase().replace(' ', '_')}_wallet`,
        refCode: generateRefCode(),
        referredBy: referrer._id,
        level1: [],
        level2: [],
        level3: [],
        level4: [],
        totalInvestment: 0,
        totalEarnings: 0,
        availableBalance: 0,
        rank: null,
        teamCount: 0,
        isActive: true,
        isAdmin: false,
      });
      
      // Update referral chains
      if (referrer._id.toString() === user2._id.toString()) {
        user1.level1.push(newUser._id);
        user2.level1.push(newUser._id);
        user2.teamCount += 1;
        user1.teamCount += 1; // Only count once for user1
      } else {
        user1.level2.push(newUser._id);
        user2.level2.push(newUser._id);
        user3.level1.push(newUser._id);
        user3.teamCount += 1;
        user1.teamCount += 1; // Only count once for user1
        user2.teamCount += 1; // Count for user2 as well
      }
      
      additionalUsers.push(newUser);
    }
    
    // Save updated team counts
    await user1.save();
    await user2.save();
    await user3.save();
    
    console.log(`   ✓ Created ${additionalUsers.length} additional users for team building`);
    
    console.log('\n📊 User Referral Tree:');
    console.log('   User1 (Root) - Team Count: ' + user1.teamCount);
    console.log('   └── User2');
    console.log('       └── User3');
    console.log('           └── User4');
    console.log('               └── User5');
    console.log(`   + ${additionalUsers.length} more users in team`);
    
    return { user1, user2, user3, user4, user5, additionalUsers };
  } catch (error) {
    console.error('   ✗ Error seeding users:', error);
    throw error;
  }
};

// Seed Sample Data for User1 (investments, earnings, withdrawals)
const seedSampleData = async (user1, user2, user3, user4, user5, plans) => {
  try {
    console.log('🌱 Seeding Sample Data for User1...');
    
    // Clear existing data
    await Investment.deleteMany({});
    await Earning.deleteMany({});
    await Withdrawal.deleteMany({});
    console.log('   ✓ Cleared existing investments, earnings, and withdrawals');
    
    // Get some plans for investments
    const plan1 = plans[0]; // $5 plan
    const plan3 = plans[2]; // $20 plan
    const plan5 = plans[4]; // $80 plan
    const plan7 = plans[6]; // $320 plan
    
    // ========== INVESTMENTS ==========
    // Create investments for different users to generate earnings for user1
    
    // Investment 1: User2 invests in Plan 3 ($20) - Approved (user1 gets level1 bonus)
    const investment1 = await Investment.create({
      user: user2._id,
      plan: plan3._id,
      amount: plan3.amount,
      paymentProof: 'https://example.com/proof1.jpg',
      status: 'Approved',
      startDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), // 10 days ago
      endDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000), // 20 days from now
      totalEarned: plan3.dailyEarning * 10, // 10 days of ROI
      lastCreditedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // Yesterday
      oneTimeBonusPaid: true,
    });
    
    // Update user2's investment stats
    user2.totalInvestment += plan3.amount;
    await user2.save();
    
    // Investment 2: User3 invests in Plan 5 ($80) - Approved (user1 gets level2 bonus)
    const investment2 = await Investment.create({
      user: user3._id,
      plan: plan5._id,
      amount: plan5.amount,
      paymentProof: 'https://example.com/proof2.jpg',
      status: 'Approved',
      startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
      endDate: new Date(Date.now() + 23 * 24 * 60 * 60 * 1000),
      totalEarned: plan5.dailyEarning * 7,
      lastCreditedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      oneTimeBonusPaid: true,
    });
    
    user3.totalInvestment += plan5.amount;
    await user3.save();
    
    // Investment 3: User4 invests in Plan 7 ($320) - Approved (user1 gets level3 bonus)
    const investment3 = await Investment.create({
      user: user4._id,
      plan: plan7._id,
      amount: plan7.amount,
      paymentProof: 'https://example.com/proof3.jpg',
      status: 'Approved',
      startDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
      endDate: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
      totalEarned: plan7.dailyEarning * 5,
      lastCreditedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      oneTimeBonusPaid: true,
    });
    
    user4.totalInvestment += plan7.amount;
    await user4.save();
    
    // Investment 4: User5 invests in Plan 1 ($5) - Approved (user1 gets level4 bonus)
    const investment4 = await Investment.create({
      user: user5._id,
      plan: plan1._id,
      amount: plan1.amount,
      paymentProof: 'https://example.com/proof4.jpg',
      status: 'Approved',
      startDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
      endDate: new Date(Date.now() + 27 * 24 * 60 * 60 * 1000),
      totalEarned: plan1.dailyEarning * 3,
      lastCreditedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      oneTimeBonusPaid: true,
    });
    
    user5.totalInvestment += plan1.amount;
    await user5.save();
    
    // Investment 5: User1 invests in Plan 5 ($80) - Approved (for ROI earnings)
    const investment5 = await Investment.create({
      user: user1._id,
      plan: plan5._id,
      amount: plan5.amount,
      paymentProof: 'https://example.com/proof5.jpg',
      status: 'Approved',
      startDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000), // 15 days ago
      endDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
      totalEarned: plan5.dailyEarning * 15, // 15 days of ROI
      lastCreditedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      oneTimeBonusPaid: true,
    });
    
    // Investment 6: User1 invests in Plan 7 ($320) - Pending
    const investment6 = await Investment.create({
      user: user1._id,
      plan: plan7._id,
      amount: plan7.amount,
      paymentProof: 'https://example.com/proof6.jpg',
      status: 'Pending',
    });
    
    // Investment 7: User1 invests in Plan 3 ($20) - Rejected
    const investment7 = await Investment.create({
      user: user1._id,
      plan: plan3._id,
      amount: plan3.amount,
      paymentProof: 'https://example.com/proof7.jpg',
      status: 'Rejected',
    });
    
    console.log('   ✓ Created 7 investments');
    
    // ========== EARNINGS FOR USER1 ==========
    
    // ROI Earnings (from user1's own investment)
    const roiEarnings = [];
    for (let i = 0; i < 15; i++) {
      const earning = await Earning.create({
        user: user1._id,
        sourceUser: user1._id,
        type: 'ROI',
        amount: plan5.dailyEarning,
        description: `Daily ROI from ${plan5.name} investment`,
      });
      roiEarnings.push(earning);
    }
    
    // Level 1 Bonus (one-time from user2's investment)
    const level1Bonus = await Earning.create({
      user: user1._id,
      sourceUser: user2._id,
      type: 'Direct',
      amount: plan3.level1Bonus,
      description: `One-time Level 1 bonus from ${user2.fullName}'s investment`,
    });
    
    // Level 1 Daily Shares (from user2's investment - 10 days)
    const level1DailyShares = [];
    for (let i = 0; i < 10; i++) {
      const earning = await Earning.create({
        user: user1._id,
        sourceUser: user2._id,
        type: 'Direct',
        amount: plan3.level1DailyShare,
        description: `Daily Level 1 share from ${user2.fullName}'s investment`,
      });
      level1DailyShares.push(earning);
    }
    
    // Level 2 Bonus (one-time from user3's investment)
    const level2Bonus = await Earning.create({
      user: user1._id,
      sourceUser: user3._id,
      type: 'Level2',
      amount: plan5.level2Bonus,
      description: `One-time Level 2 bonus from ${user3.fullName}'s investment`,
    });
    
    // Level 2 Daily Shares (from user3's investment - 7 days)
    for (let i = 0; i < 7; i++) {
      await Earning.create({
        user: user1._id,
        sourceUser: user3._id,
        type: 'Level2',
        amount: plan5.level2DailyShare,
        description: `Daily Level 2 share from ${user3.fullName}'s investment`,
      });
    }
    
    // Level 3 Bonus (one-time from user4's investment)
    await Earning.create({
      user: user1._id,
      sourceUser: user4._id,
      type: 'Level3',
      amount: plan7.level3Bonus,
      description: `One-time Level 3 bonus from ${user4.fullName}'s investment`,
    });
    
    // Level 3 Daily Shares (from user4's investment - 5 days)
    for (let i = 0; i < 5; i++) {
      await Earning.create({
        user: user1._id,
        sourceUser: user4._id,
        type: 'Level3',
        amount: plan7.level3DailyShare,
        description: `Daily Level 3 share from ${user4.fullName}'s investment`,
      });
    }
    
    // Level 4 Bonus (one-time from user5's investment)
    await Earning.create({
      user: user1._id,
      sourceUser: user5._id,
      type: 'Level4',
      amount: plan1.level4Bonus,
      description: `One-time Level 4 bonus from ${user5.fullName}'s investment`,
    });
    
    // Level 4 Daily Shares (from user5's investment - 3 days)
    for (let i = 0; i < 3; i++) {
      await Earning.create({
        user: user1._id,
        sourceUser: user5._id,
        type: 'Level4',
        amount: plan1.level4DailyShare,
        description: `Daily Level 4 share from ${user5.fullName}'s investment`,
      });
    }
    
    // Rank Reward (if user1 qualifies for a rank)
    const leaderRank = await Rank.findOne({ name: 'Leader' });
    if (leaderRank && user1.teamCount >= leaderRank.teamSize) {
      await Earning.create({
        user: user1._id,
        type: 'RankReward',
        amount: leaderRank.reward,
        description: `Rank reward for achieving ${leaderRank.name} rank`,
      });
      user1.rank = leaderRank.name;
    }
    
    console.log('   ✓ Created earnings for User1');
    
    // Calculate totals for user1
    const totalInvestment = plan5.amount; // Only approved investment
    const totalEarnings = 
      (plan5.dailyEarning * 15) + // ROI
      plan3.level1Bonus + // Level 1 bonus
      (plan3.level1DailyShare * 10) + // Level 1 daily shares
      plan5.level2Bonus + // Level 2 bonus
      (plan5.level2DailyShare * 7) + // Level 2 daily shares
      plan7.level3Bonus + // Level 3 bonus
      (plan7.level3DailyShare * 5) + // Level 3 daily shares
      plan1.level4Bonus + // Level 4 bonus
      (plan1.level4DailyShare * 3) + // Level 4 daily shares
      (leaderRank ? leaderRank.reward : 0); // Rank reward
    
    // ========== WITHDRAWALS FOR USER1 ==========
    
    // Withdrawal 1: Paid
    const withdrawal1 = await Withdrawal.create({
      user: user1._id,
      amount: 50,
      method: 'Binance',
      accountDetails: 'Binance Wallet: ahmed_wallet',
      status: 'Paid',
      adminNote: 'Payment processed successfully',
    });
    
    // Withdrawal 2: Pending
    const withdrawal2 = await Withdrawal.create({
      user: user1._id,
      amount: 30,
      method: 'JazzCash',
      accountDetails: 'JazzCash: 03001234567',
      status: 'Pending',
    });
    
    // Withdrawal 3: Approved (ready to pay)
    const withdrawal3 = await Withdrawal.create({
      user: user1._id,
      amount: 25,
      method: 'EasyPaisa',
      accountDetails: 'EasyPaisa: 03121234567',
      status: 'Approved',
      adminNote: 'Approved, pending payment',
    });
    
    console.log('   ✓ Created 3 withdrawals for User1');
    
    // Update user1's financial stats
    const totalWithdrawn = 50; // Only paid withdrawal
    const availableBalance = totalEarnings - totalWithdrawn - 30 - 25; // Minus pending withdrawals
    
    user1.totalInvestment = totalInvestment;
    user1.totalEarnings = totalEarnings;
    user1.availableBalance = Math.max(0, availableBalance);
    await user1.save();
    
    console.log('   ✓ Updated User1 stats:');
    console.log(`      Total Investment: $${totalInvestment}`);
    console.log(`      Total Earnings: $${totalEarnings.toFixed(2)}`);
    console.log(`      Available Balance: $${user1.availableBalance.toFixed(2)}`);
    console.log(`      Team Count: ${user1.teamCount}`);
    console.log(`      Rank: ${user1.rank || 'None'}`);
    
  } catch (error) {
    console.error('   ✗ Error seeding sample data:', error);
    throw error;
  }
};

// Main seeding function
const seedDatabase = async () => {
  try {
    console.log('\n🚀 Starting Database Seeding...\n');
    
    // Connect to database
    await connectDB();
    console.log('✓ Connected to MongoDB\n');
    
    // Seed Plans
    const plans = await seedPlans();
    console.log('');
    
    // Seed Ranks
    await seedRanks();
    console.log('');
    
    // Seed Users
    const { user1, user2, user3, user4, user5 } = await seedUsers();
    console.log('');
    
    // Seed Sample Data for User1
    await seedSampleData(user1, user2, user3, user4, user5, plans);
    console.log('');
    
    console.log('✅ Database seeding completed successfully!\n');
    console.log('📝 Summary:');
    console.log('   - Plans: 10');
    console.log('   - Ranks: 9');
    console.log('   - Users: 18+ (in referral tree)');
    console.log('   - Investments: 7 (for User1 and team)');
    console.log('   - Earnings: Multiple (ROI, Level 1-4, Rank Reward)');
    console.log('   - Withdrawals: 3 (Paid, Pending, Approved)');
    console.log('\n🔑 Default password for all users: password123');
    console.log('\n👤 Test Users:');
    console.log('   - ahmed.ali@gmail.com (Root user - Ahmed Ali)');
    console.log('   - fatima.khan@gmail.com (Referred by User1 - Fatima Khan)');
    console.log('   - muhammad.hassan@gmail.com (Referred by User2 - Muhammad Hassan)');
    console.log('   - ayesha.malik@gmail.com (Referred by User3 - Ayesha Malik)');
    console.log('   - ali.raza@gmail.com (Referred by User4 - Ali Raza)');
    
    // Close connection
    await mongoose.connection.close();
    console.log('\n✓ Database connection closed');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error seeding database:', error);
    await mongoose.connection.close();
    process.exit(1);
  }
};

// Run seeding
seedDatabase();

