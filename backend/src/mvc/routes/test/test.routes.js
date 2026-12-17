import express from "express";
import testController from "../../controllers/test/test.controller.js";
import auth from "../../middlewares/auth.js";
import isAdmin from "../../middlewares/isAdmin.js";

const router = express.Router();

// Test daily ROI job (admin only)
router.post("/test/daily-roi", auth, isAdmin, testController.testDailyROIController);

// Test weekly salary job (admin only)
router.post("/test/weekly-salary", auth, isAdmin, testController.testWeeklySalaryController);

export { router as testRouter };

