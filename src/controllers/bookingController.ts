import type { Request, Response } from "express";
import type { BookingStatus } from "@/types";
import { randomUUID } from "crypto";
import pool from "../db/db.js";

export const createBooking = async (req: Request, res: Response): Promise<void> => {
  try {
    const user_id = (req.user as { user_id?: string } | undefined)?.user_id;
    if (!user_id) {
      res.status(401).json({ error: "Not authenticated" });
      return;
    }
    const {
      car_id,
      start_date,
      end_date,
    }: { car_id: string; start_date: string; end_date: string } = req.body;

    const carQuery = await pool.query(
      "SELECT price_per_day FROM cars WHERE car_id = $1",
      [car_id]
    );
    if (carQuery.rows.length === 0) {
      res.status(404).json({ error: "Vehicle not found in database" });
      return;
    }

    const pricePerDay: number = carQuery.rows[0].price_per_day;
    const start = new Date(start_date);
    const end = new Date(end_date);
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));

    if (days <= 0) {
      res.status(400).json({ error: "Return date must be at least 1 day after pickup" });
      return;
    }

    const totalPrice = days * pricePerDay;

    const booking_id = randomUUID();

    const newBooking = await pool.query(
      `INSERT INTO booking (booking_id, user_id, car_id, start_date, end_date, total_price, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'pending') RETURNING *`,
      [booking_id, user_id, car_id, start_date, end_date, totalPrice]
    );

    res.status(201).json({
      message: "Booking initiated successfully!",
      booking: newBooking.rows[0],
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("Booking error:", message);
    res.status(500).json({ error: message });
  }
};

export const getUserBookings = async (req: Request, res: Response): Promise<void> => {
  try {
    const { user_id: requestedUserId } = req.params;
    const reqUser = req.user as { user_id?: string; role?: string } | undefined;
    const isAdminOrOwner =
      reqUser?.role === "admin" || reqUser?.role === "owner";
    if (!isAdminOrOwner && requestedUserId !== reqUser?.user_id) {
      res.status(403).json({ error: "Forbidden" });
      return;
    }
    const result = await pool.query(
      `SELECT b.*, c.brand, c.model, c.type, c.image, c.fuel_type, c.seating_capacity, c.location
       FROM booking b
       JOIN cars c ON b.car_id = c.car_id
       WHERE b.user_id = $1
       ORDER BY b.created_at DESC`,
      [requestedUserId]
    );
    res.json(result.rows);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error(err);
    res.status(500).json({ error: message });
  }
};

export const getAllBookings = async (_req: Request, res: Response): Promise<void> => {
  try {
    const result = await pool.query(
      `SELECT b.*, c.brand, c.model, c.type, c.image, c.price_per_day,
              u.name as user_name, u.email as user_email
       FROM booking b
       JOIN cars c ON b.car_id = c.car_id
       JOIN users u ON b.user_id = u.user_id
       ORDER BY b.created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error(err);
    res.status(500).json({ error: message });
  }
};

const VALID_STATUSES: BookingStatus[] = [
  "confirmed",
  "cancelled",
  "completed",
  "pending",
];

export const updateBookingStatus = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const { status } = req.body as { status: BookingStatus };

    if (!VALID_STATUSES.includes(status)) {
      res.status(400).json({ error: "Invalid status" });
      return;
    }

    const result = await pool.query(
      "UPDATE booking SET status = $1 WHERE booking_id = $2 RETURNING *",
      [status, id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: "Booking not found" });
      return;
    }

    res.json({ message: "Status updated", booking: result.rows[0] });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error(err);
    res.status(500).json({ error: message });
  }
};
