import { Router, type Router as ExpressRouter } from "express";
import {
  createBooking,
  getUserBookings,
  getAllBookings,
  updateBookingStatus,
} from "../controllers/bookingController.js";
import { authenticate } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/authorize.js";

const router: ExpressRouter = Router();

router.post("/", authenticate, createBooking);
router.get("/all", authenticate, requireRole("owner", "admin"), getAllBookings);
router.get("/user/:user_id", authenticate, getUserBookings);
router.patch(
  "/:id/status",
  authenticate,
  requireRole("owner", "admin"),
  updateBookingStatus
);

export default router;
