import { Router, type Router as ExpressRouter, type Request, type Response } from "express";
import pool from "../db/db.js";
import { authenticate } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/authorize.js";

const router: ExpressRouter = Router();

const getUsers = async (_req: Request, res: Response): Promise<void> => {
  try {
    const users = await pool.query(
      "SELECT user_id, name, email, phone, role, created_at FROM users ORDER BY created_at DESC"
    );
    res.json(users.rows);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    res.status(500).json({ error: message });
  }
};

router.get("/", authenticate, requireRole("owner", "admin"), getUsers);

export default router;
