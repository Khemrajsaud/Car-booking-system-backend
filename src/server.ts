import "dotenv/config";
import express from "express";
import cors from "cors";
import pool from "./db/db.js";
import authRoutes from "./routes/authRoutes.js";
import carRoutes from "./routes/carRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import usersRoutes from "./routes/usersRoutes.js";
import { authenticate } from "./middleware/authMiddleware.js";

const app = express();
const PORT = Number(process.env.PORT ?? 5000);

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

// ── Public auth ───────────────────────────────────────────────────────────────
app.use("/api/auth", authRoutes);

// ── Protected routes ──────────────────────────────────────────────────────────
// (car mutations and role checks are enforced inside carRoutes.ts)
app.use("/admin/cars", carRoutes);
app.use("/api/bookings", authenticate, bookingRoutes);
app.use("/users", authenticate, usersRoutes);

// Health check
app.get("/", (_req, res) => {
  res.send("CarGo API is running 🚗");
});

// ── DB test + start ───────────────────────────────────────────────────────────
const start = async (): Promise<void> => {
  try {
    const result = await pool.query("SELECT NOW()");
    console.log("✅ PostgreSQL connected:", result.rows[0].now);
  } catch (err) {
    console.error("❌ Database connection error:", err);
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
};

start();
