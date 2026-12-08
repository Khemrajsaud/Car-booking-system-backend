import type { Request, Response } from "express";
import pool from "../db/db.js";

export const deleteCar = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    await pool.query("DELETE FROM cars WHERE car_id = $1", [id]);
    res.status(200).json({ message: "Vehicle removed successfully from database ✅" });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error(err);
    res.status(500).json({ error: message });
  }
};

export const updateCar = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const {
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

    if (req.file) {
      const imagePath = req.file.path;
      await pool.query(
        `UPDATE cars
         SET brand=$1, model=$2, type=$3, year=$4, price_per_day=$5,
             fuel_type=$6, image=$7, seating_capacity=$8, location=$9, description=$10
         WHERE car_id=$11`,
        [
          brand, model, type, year, price_per_day,
          fuel_type, imagePath, seating_capacity, location, description, id,
        ]
      );
    } else {
      await pool.query(
        `UPDATE cars
         SET brand=$1, model=$2, type=$3, year=$4, price_per_day=$5,
             fuel_type=$6, seating_capacity=$7, location=$8, description=$9
         WHERE car_id=$10`,
        [brand, model, type, year, price_per_day, fuel_type, seating_capacity, location, description, id]
      );
    }

    res.status(200).json({ message: "Car updated successfully ✅" });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("Update error:", message);
    res.status(500).json({ error: message });
  }
};
