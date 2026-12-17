import mongoose from "mongoose";

const rankSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    reward: { type: Number, default: 0 },
    teamSize: { type: Number, required: true },
    weeklySalary: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("Rank", rankSchema);

