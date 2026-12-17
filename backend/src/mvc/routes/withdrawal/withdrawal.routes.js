import express from "express";
import withdrawalController from "../../controllers/withdrawal/withdrawal.controller.js";
import { withdrawalRoutes } from "../routes-strings.js";
import auth from "../../middlewares/auth.js";

const router = express.Router();

// Create withdrawal request (authenticated user)
router.post(withdrawalRoutes.CREATE_WITHDRAWAL, auth, withdrawalController.createWithdrawalController);

// Get user's withdrawals (authenticated user)
router.get(withdrawalRoutes.MY_WITHDRAWALS, auth, withdrawalController.getMyWithdrawalsController);

export { router as withdrawalRouter };

