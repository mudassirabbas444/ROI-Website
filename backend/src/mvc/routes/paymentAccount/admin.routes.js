import express from "express";
import paymentAccountController from "../../controllers/paymentAccount/paymentAccount.controller.js";
import auth from "../../middlewares/auth.js";
import isAdmin from "../../middlewares/isAdmin.js";

const router = express.Router();

// Get all payment accounts (admin - includes inactive)
router.get("/", auth, isAdmin, paymentAccountController.getAllPaymentAccountsController);

// Create payment account (admin)
router.post("/", auth, isAdmin, paymentAccountController.createPaymentAccountController);

// Update payment account (admin)
router.put("/:id", auth, isAdmin, paymentAccountController.updatePaymentAccountController);

// Delete payment account (admin)
router.delete("/:id", auth, isAdmin, paymentAccountController.deletePaymentAccountController);

export { router as adminPaymentAccountRouter };

