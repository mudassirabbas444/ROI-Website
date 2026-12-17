import Rank from '../mvc/models/Rank.js';
import { connectDB } from '../init/db.js';

/**
 * Seed Rank collection with predefined ranks
 */
const rankData = [
    { name: "Leader", reward: 5, teamSize: 15, weeklySalary: 0 },
    { name: "Junior Leader", reward: 12, teamSize: 30, weeklySalary: 0 },
    { name: "Team Leader", reward: 25, teamSize: 60, weeklySalary: 0 },
    { name: "Area Leader", reward: 50, teamSize: 120, weeklySalary: 10 },
    { name: "Manager", reward: 100, teamSize: 240, weeklySalary: 20 },
    { name: "Senior Manager", reward: 200, teamSize: 480, weeklySalary: 40 },
    { name: "Director", reward: 400, teamSize: 960, weeklySalary: 80 },
    { name: "Senior Director", reward: 800, teamSize: 1920, weeklySalary: 160 },
    { name: "Emerald", reward: 3400, teamSize: 7680, weeklySalary: 320 }
];

export const seedRanks = async () => {
    try {
        console.log('Starting rank seeding...');
        
        for (const rankInfo of rankData) {
            const existingRank = await Rank.findOne({ name: rankInfo.name });
            
            if (existingRank) {
                // Update existing rank
                await Rank.findByIdAndUpdate(existingRank._id, rankInfo);
                console.log(`✓ Updated rank: ${rankInfo.name}`);
            } else {
                // Create new rank
                const rank = new Rank(rankInfo);
                await rank.save();
                console.log(`✓ Created rank: ${rankInfo.name}`);
            }
        }
        
        console.log('Rank seeding completed successfully');
        return { success: true, message: 'Ranks seeded successfully' };
    } catch (error) {
        console.error('Error seeding ranks:', error);
        return { success: false, error: error.message };
    }
};

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
    connectDB().then(() => {
        seedRanks().then(() => {
            process.exit(0);
        });
    });
}

export default seedRanks;

