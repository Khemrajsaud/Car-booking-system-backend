import type { Request, Response } from "express";
import pool from "../db/db.js";

export const addCar = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      car_id,
      brand,
      model,
      type,
      year,
      price_per_day,
      fuel_type,
      seating_capacity,
      location,
      description,
    } = req.body as Record<string, string>;

    const image = req.file ? req.file.path : null;

    const query = `
      INSERT INTO cars (
        car_id, brand, model, type, year,
        price_per_day, fuel_type, image,
        seating_capacity, location, description, created_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NOW())
      RETURNING *;
    `;

    const values = [
      car_id,
      brand,
      model,
      type,
      year,
      price_per_day,
      fuel_type,
      image,
      seating_capacity,
      location,
      description,
    ];

    const result = await pool.query(query, values);
    res.status(201).json({ message: "Car added successfully", car: result.rows[0] });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("Add car error:", message);
    res.status(500).json({ error: message });
  }
};

export const getCars = async (_req: Request, res: Response): Promise<void> => {
  try {
    const result = await pool.query(
      "SELECT * FROM cars ORDER BY created_at DESC, brand ASC"
    );
    res.status(200).json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export const getCarById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const car = await pool.query("SELECT * FROM cars WHERE car_id = $1", [id]);

    if (car.rows.length === 0) {
      res.status(404).json({ error: "Car not found" });
      return;
    }

    res.json(car.rows[0]);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("Get car error:", message);
    res.status(500).json({ error: message });
  }
};
