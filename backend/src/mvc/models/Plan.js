import mongoose from "mongoose";

const planSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    amount: { type: Number, required: true },
    dailyEarning: { type: Number, required: true },

    // Offer fields
    isOffer: { type: Boolean, default: false },
    // When set, this plan will be treated as a limited-time offer for users.
    // Existing investments will continue to earn even after this date.
    expiresAt: { type: Date, default: null },

    level1Bonus: { type: Number, default: 0 },
    level1DailyShare: { type: Number, default: 0 },

    level2Bonus: { type: Number, default: 0 },
    level2DailyShare: { type: Number, default: 0 },

    level3Bonus: { type: Number, default: 0 },
    level3DailyShare: { type: Number, default: 0 },

    level4Bonus: { type: Number, default: 0 },
    level4DailyShare: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("Plan", planSchema);

