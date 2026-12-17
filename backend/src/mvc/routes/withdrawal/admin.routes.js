import express from "express";
import adminController from "../../controllers/withdrawal/admin.controller.js";
import { adminWithdrawalRoutes } from "../routes-strings.js";
import auth from "../../middlewares/auth.js";
import isAdmin from "../../middlewares/isAdmin.js";
import { uploadReceipt } from "../../middlewares/receiptUpload.js";

const router = express.Router();

// Get all withdrawals with filters (admin only)
router.get(adminWithdrawalRoutes.GET_WITHDRAWALS, auth, isAdmin, adminController.getAllWithdrawalsController);

// Approve withdrawal and mark as Paid (admin only) - with receipt upload
router.patch(adminWithdrawalRoutes.APPROVE_WITHDRAWAL, auth, isAdmin, uploadReceipt, adminController.approveWithdrawalController);

// Reject withdrawal and refund balance (admin only)
router.patch(adminWithdrawalRoutes.REJECT_WITHDRAWAL, auth, isAdmin, adminController.rejectWithdrawalController);

export { router as adminWithdrawalRouter };

