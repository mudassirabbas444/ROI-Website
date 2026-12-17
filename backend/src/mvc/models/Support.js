import mongoose from "mongoose";

const supportSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true },
    status: { 
      type: String, 
      enum: ["Open", "In Progress", "Resolved", "Closed"], 
      default: "Open" 
    },
    adminResponse: { type: String },
    respondedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    respondedAt: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model("Support", supportSchema);

