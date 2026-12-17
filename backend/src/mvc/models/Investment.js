import mongoose from "mongoose";

const investmentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    plan: { type: mongoose.Schema.Types.ObjectId, ref: "Plan", required: true },

    amount: { type: Number, required: true },
    paymentProof: { type: String },
    status: { 
      type: String, 
      enum: ["Pending", "Approved", "Rejected"], 
      default: "Pending" 
    },

    startDate: { type: Date },
    endDate: { type: Date },
    totalEarned: { type: Number, default: 0 },
    lastCreditedAt: { type: Date },
    oneTimeBonusPaid: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model("Investment", investmentSchema);

