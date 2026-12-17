import express from "express";
import adminController from "../../controllers/investment/admin.controller.js";
import { adminRoutes } from "../routes-strings.js";
import auth from "../../middlewares/auth.js";
import isAdmin from "../../middlewares/isAdmin.js";

const router = express.Router();

// Get all investments with filters (admin only)
router.get(adminRoutes.GET_INVESTMENTS, auth, isAdmin, adminController.getAllInvestmentsController);

// Approve investment (admin only)
router.patch(adminRoutes.APPROVE_INVESTMENT, auth, isAdmin, adminController.approveInvestmentController);

// Reject investment (admin only)
router.patch(adminRoutes.REJECT_INVESTMENT, auth, isAdmin, adminController.rejectInvestmentController);

export { router as adminInvestmentRouter };

