import express from "express";
import adminController from "../../controllers/admin/admin.controller.js";
import planController from "../../controllers/admin/plan.controller.js";
import rankController from "../../controllers/admin/rank.controller.js";
import { adminRoutes } from "../routes-strings.js";
import auth from "../../middlewares/auth.js";
import isAdmin from "../../middlewares/isAdmin.js";

const router = express.Router();

// Get admin overview (admin only)
router.get(adminRoutes.OVERVIEW, auth, isAdmin, adminController.getAdminOverviewController);

// Seed ranks (admin only)
router.post(adminRoutes.SEED_RANKS, auth, isAdmin, rankController.seedRanksController);

// Get all users with filters (admin only)
router.get(adminRoutes.GET_USERS, auth, isAdmin, adminController.getUsersController);

// Get user earning details (admin only)
router.get(adminRoutes.GET_USER_EARNINGS, auth, isAdmin, adminController.getUserEarningsController);

// Get user team data (admin only)
router.get(adminRoutes.GET_USER_TEAM, auth, isAdmin, adminController.getUserTeamController);

// Reset user password (admin only)
router.post(adminRoutes.RESET_USER_PASSWORD, auth, isAdmin, adminController.resetUserPasswordController);

// Plans CRUD (admin only)
router.get(adminRoutes.GET_PLANS, auth, isAdmin, planController.getPlansController);
router.post(adminRoutes.CREATE_PLAN, auth, isAdmin, planController.createPlanController);
router.put(adminRoutes.UPDATE_PLAN, auth, isAdmin, planController.updatePlanController);
router.delete(adminRoutes.DELETE_PLAN, auth, isAdmin, planController.deletePlanController);

// Ranks CRUD (admin only)
router.get(adminRoutes.GET_RANKS, auth, isAdmin, rankController.getRanksController);
router.post(adminRoutes.CREATE_RANK, auth, isAdmin, rankController.createRankController);
router.put(adminRoutes.UPDATE_RANK, auth, isAdmin, rankController.updateRankController);
router.delete(adminRoutes.DELETE_RANK, auth, isAdmin, rankController.deleteRankController);

export { router as adminRouter };

