import express from "express";
import paymentAccountController from "../../controllers/paymentAccount/paymentAccount.controller.js";

const router = express.Router();

// Get all active payment accounts (public route - no auth required)
router.get("/", paymentAccountController.getPaymentAccountsController);

export { router as paymentAccountRouter };

