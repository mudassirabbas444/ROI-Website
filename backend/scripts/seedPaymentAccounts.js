import mongoose from "mongoose";
import PaymentAccount from "../src/mvc/models/PaymentAccount.js";
import { env } from "../src/config/env.js";

const paymentAccounts = [
  {
    name: "Meezan Account No.",
    accountNumber: "0098830107140467",
    accountHolderName: "Muhammad Muntazir Khan",
    type: "Bank",
    isActive: true,
    displayOrder: 1
  },
  {
    name: "Jazzcash and Easypaisa",
    accountNumber: "03076979277",
    accountHolderName: "Muhammad Muntazir Khan",
    type: "Jazzcash",
    isActive: true,
    displayOrder: 2
  },
  {
    name: "Easypaisa",
    accountNumber: "03262208201",
    accountHolderName: "Danish Ali",
    type: "Easypaisa",
    isActive: true,
    displayOrder: 3
  },
  {
    name: "Binance Wallet Address",
    accountNumber: "0xd50738b08c7da487871a56cea2eea628af59a184",
    accountHolderName: null,
    type: "Binance",
    isActive: true,
    displayOrder: 4
  }
];

const seedPaymentAccounts = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(env.MONGODB_URI);
    console.log("Connected to MongoDB");

    // Clear existing payment accounts (optional - comment out if you want to keep existing)
    // await PaymentAccount.deleteMany({});
    // console.log("Cleared existing payment accounts");

    // Insert payment accounts
    for (const account of paymentAccounts) {
      const existingAccount = await PaymentAccount.findOne({ 
        accountNumber: account.accountNumber 
      });

      if (!existingAccount) {
        await PaymentAccount.create(account);
        console.log(`✓ Created payment account: ${account.name}`);
      } else {
        console.log(`- Payment account already exists: ${account.name}`);
      }
    }

    console.log("\n✅ Payment accounts seeding completed!");
    process.exit(0);
  } catch (error) {
    console.error("Error seeding payment accounts:", error);
    process.exit(1);
  }
};

// Run the seed function
seedPaymentAccounts();

