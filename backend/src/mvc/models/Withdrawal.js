import mongoose from "mongoose";

const withdrawalSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    amount: { type: Number, required: true },
    method: { type: String, required: true },
    accountDetails: { type: String, required: true },

    status: { 
      type: String, 
      enum: ["Pending", "Approved", "Rejected", "Paid"], 
      default: "Pending" 
    },
    adminNote: { type: String },
    receipt: { type: String }, // URL to the payment receipt uploaded by admin
  },
  { timestamps: true }
);

export default mongoose.model("Withdrawal", withdrawalSchema);

