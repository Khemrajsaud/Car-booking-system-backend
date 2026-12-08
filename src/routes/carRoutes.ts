import { Router, type Router as ExpressRouter } from "express";
import { addCar, getCars, getCarById } from "../controllers/carsController.js";
import { updateCar, deleteCar } from "../controllers/manageCarController.js";
import { getRecommendations } from "../controllers/recommendationController.js";
import { upload } from "../middleware/cloudinaryConfig.js";
import { authenticate } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/authorize.js";

const router: ExpressRouter = Router();

// Public — fleet browsing
router.get("/", getCars);
router.get("/:id", getCarById);
router.get("/:id/recommendations", getRecommendations);

// Admin/Owner only — fleet mutations
router.post("/", authenticate, requireRole("owner", "admin"), upload.single("image"), addCar);
router.put("/:id", authenticate, requireRole("owner", "admin"), upload.single("image"), updateCar);
router.delete("/:id", authenticate, requireRole("owner", "admin"), deleteCar);

export default router;
