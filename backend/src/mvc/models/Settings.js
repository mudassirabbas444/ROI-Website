import mongoose from "mongoose";

const settingsSchema = new mongoose.Schema(
  {
    paymentMethods: {
      binance: { type: Boolean, default: false },
      jazzcash: { type: Boolean, default: false },
      easypaisa: { type: Boolean, default: false },
      bank: { type: Boolean, default: false },
    },

    referralLevels: {
      level1: { type: Number, default: 0 },
      level2: { type: Number, default: 0 },
      level3: { type: Number, default: 0 },
      level4: { type: Number, default: 0 },
    },

    minWithdraw: { type: Number, default: 0 },
    maxWithdraw: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("Settings", settingsSchema);

