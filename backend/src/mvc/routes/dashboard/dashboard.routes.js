import express from "express";
import dashboardController from "../../controllers/dashboard/dashboard.controller.js";
import { dashboardRoutes } from "../routes-strings.js";
import auth from "../../middlewares/auth.js";

const router = express.Router();

// Get user dashboard summary (authenticated)
router.get(dashboardRoutes.DASHBOARD, auth, dashboardController.getDashboardController);

// Get user earnings (authenticated)
router.get(dashboardRoutes.EARNINGS, auth, dashboardController.getEarningsController);

// Get user team data (authenticated)
router.get(dashboardRoutes.TEAM, auth, dashboardController.getTeamController);

// Get user referral code and link (authenticated)
router.get(dashboardRoutes.REFERRAL_INFO, auth, dashboardController.getReferralInfoController);

// Get daily earnings records (authenticated)
router.get(dashboardRoutes.DAILY_EARNINGS, auth, dashboardController.getDailyEarningsController);

export { router as dashboardRouter };

