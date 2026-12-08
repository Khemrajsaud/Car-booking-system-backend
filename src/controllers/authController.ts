import type { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { randomUUID } from "crypto";
import pool from "../db/db.js";

export const signup = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      name,
      email,
      password,
      phone,
      role,
      invite_code,
    }: {
      name: string;
      email: string;
      password: string;
      phone: string;
      role?: string;
      invite_code?: string;
    } = req.body;

    const userRole = role || "user";

    if (userRole === "admin" || userRole === "owner") {
      if (!invite_code) {
        res.status(400).json({ message: "Invite code is required for admin/owner signup" });
        return;
      }

      const codeResult = await pool.query(
        "SELECT role, used FROM invite_codes WHERE code = $1",
        [invite_code]
      );

      if (codeResult.rows.length === 0) {
        res.status(400).json({ message: "Invalid invite code" });
        return;
      }

      if (codeResult.rows[0].used) {
        res.status(400).json({ message: "Invite code already used" });
        return;
      }

      if (codeResult.rows[0].role !== userRole) {
        res.status(400).json({ message: "Invite code does not match selected role" });
        return;
      }
    }

    const existing = await pool.query(
      "SELECT user_id FROM users WHERE email = $1",
      [email]
    );
    if (existing.rows.length > 0) {
      res.status(400).json({ message: "User already exists" });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user_id = randomUUID();

    const newUser = await pool.query(
      `INSERT INTO users (user_id, name, email, password, phone, role)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING user_id, name, email, phone, role, created_at`,
      [user_id, name, email, hashedPassword, phone, userRole]
    );

    if (userRole === "admin" || userRole === "owner") {
      await pool.query("UPDATE invite_codes SET used = TRUE WHERE code = $1", [invite_code]);
    }

    res.status(201).json({ message: "User created", user: newUser.rows[0] });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    res.status(500).json({ error: message });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password }: { email: string; password: string } = req.body;

    const result = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );

    if (result.rows.length === 0) {
      res.status(400).json({ message: "Invalid credentials" });
      return;
    }

    const user = result.rows[0];
    const valid = await bcrypt.compare(password, user.password);

    if (!valid) {
      res.status(400).json({ message: "Invalid credentials" });
      return;
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      res.status(500).json({ error: "Server misconfigured: JWT_SECRET missing" });
      return;
    }

    const token = jwt.sign(
      { user_id: user.user_id, role: user.role },
      secret,
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        user_id: user.user_id,
        id: user.user_id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    res.status(500).json({ error: message });
  }
};
