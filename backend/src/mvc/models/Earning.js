import mongoose from "mongoose";

const earningSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    sourceUser: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

    type: { 
      type: String, 
      enum: ["ROI", "Direct", "Level2", "Level3", "Level4", "RankReward"],
      required: true 
    },

    amount: { type: Number, required: true },
    description: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model("Earning", earningSchema);

