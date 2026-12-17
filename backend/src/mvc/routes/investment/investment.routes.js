import express from "express";
import investmentController from "../../controllers/investment/investment.controller.js";
import { investmentRoutes } from "../routes-strings.js";
import auth from "../../middlewares/auth.js";
import { uploadReceipt } from "../../middlewares/receiptUpload.js";

const router = express.Router();

// Get all plans (public)
router.get(investmentRoutes.GET_PLANS, investmentController.getAllPlansController);

// Create investment (authenticated user)
router.post(investmentRoutes.CREATE_INVESTMENT, auth, uploadReceipt, investmentController.createInvestmentController);

// Reinvest from available balance (authenticated user)
router.post(investmentRoutes.REINVEST, auth, investmentController.reinvestController);

// Get user's investments (authenticated user)
router.get(investmentRoutes.MY_INVESTMENTS, auth, investmentController.getMyInvestmentsController);

export { router as investmentRouter };

