import mongoose from "mongoose";

const paymentAccountSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true }, // e.g., "Meezan Account", "Jazzcash", "Easypaisa", "Binance"
    accountNumber: { type: String, required: true, trim: true },
    accountHolderName: { type: String, trim: true },
    type: { 
      type: String, 
      enum: ["Bank", "Jazzcash", "Easypaisa", "Binance", "Other"], 
      required: true 
    },
    isActive: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 }, // For ordering accounts in display
    minLimit: { type: Number, default: 1 }, // Minimum withdrawal amount for this account
    maxLimit: { type: Number, default: null }, // Maximum withdrawal amount for this account (null = no limit)
  },
  { timestamps: true }
);

export default mongoose.model("PaymentAccount", paymentAccountSchema);

