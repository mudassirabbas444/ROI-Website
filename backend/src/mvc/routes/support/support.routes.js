import express from "express";
import supportController from "../../controllers/support/support.controller.js";
import auth from "../../middlewares/auth.js";
import isAdmin from "../../middlewares/isAdmin.js";

const router = express.Router();

// User routes
router.post("/", auth, supportController.createSupportController);
router.get("/my", auth, supportController.getMySupportController);
router.get("/:id", auth, supportController.getSupportByIdController);

// Admin routes
router.get("/", auth, isAdmin, supportController.getAllSupportController);
router.post("/:id/respond", auth, isAdmin, supportController.respondToSupportController);
router.patch("/:id/status", auth, isAdmin, supportController.updateSupportStatusController);
router.delete("/:id", auth, isAdmin, supportController.deleteSupportController);
router.get("/admin/stats", auth, isAdmin, supportController.getSupportStatsController);

export { router as supportRouter };

