import type { Request, Response } from "express";
import type { Car, CarWithSimilarity } from "@/types";
import pool from "../db/db.js";

export const getRecommendations = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const carId = req.params.id ?? req.params.carId;
    const fastApiBaseUrl =
      process.env.FASTAPI_URL?.trim() ?? "http://localhost:8000";

    const carResult = await pool.query(
      "SELECT * FROM cars WHERE car_id = $1",
      [carId]
    );
    if (carResult.rows.length === 0) {
      res.status(404).json({ error: "Car not found" });
      return;
    }

    const targetCar: Car = carResult.rows[0];

    const aiRecommendations = await getAiRecommendations(
      fastApiBaseUrl,
      targetCar
    );
    if (aiRecommendations.length > 0) {
      res.json(aiRecommendations.slice(0, 5));
      return;
    }

    // Fallback: similarity scoring
    const allCarsResult = await pool.query(
      "SELECT * FROM cars WHERE car_id != $1",
      [carId]
    );
    const recommendations: CarWithSimilarity[] = (allCarsResult.rows as Car[])
      .map((car) => ({ ...car, similarity: calculateSimilarity(targetCar, car) }))
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 5);

    res.json(recommendations);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

interface FastApiRecommendation {
  brand?: string;
  model?: string;
  type?: string;
  fuel_type?: string;
  distance?: number;
}

async function getAiRecommendations(
  fastApiBaseUrl: string,
  targetCar: Car
): Promise<CarWithSimilarity[]> {
  try {
    const response = await fetch(
      `${fastApiBaseUrl}/recommend/by-vehicle?top_n=10`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brand: targetCar.brand,
          model: targetCar.model,
          type: targetCar.type,
          year: targetCar.year,
          price_per_day: targetCar.price_per_day,
          fuel_type: targetCar.fuel_type,
          seating_capacity: targetCar.seating_capacity,
          location: targetCar.location,
        }),
      }
    );

    if (!response.ok) throw new Error(`FastAPI error: ${response.status}`);

    const payload = (await response.json()) as
      | FastApiRecommendation[]
      | {
          recommendations?: FastApiRecommendation[];
          results?: FastApiRecommendation[];
          data?: FastApiRecommendation[];
        };

    const rawRecs: FastApiRecommendation[] = Array.isArray(payload)
      ? payload
      : (payload as { recommendations?: FastApiRecommendation[] })
          .recommendations ??
        (payload as { results?: FastApiRecommendation[] }).results ??
        (payload as { data?: FastApiRecommendation[] }).data ??
        [];

    if (rawRecs.length === 0) return [];

    const dbCarsResult = await pool.query(
      "SELECT * FROM cars WHERE car_id != $1",
      [targetCar.car_id]
    );
    const dbCars: Car[] = dbCarsResult.rows;

    const matched: CarWithSimilarity[] = [];
    const usedDbIds = new Set<string>();

    for (const rec of rawRecs) {
      if (matched.length >= 5) break;

      const recBrand = (rec.brand ?? "").toLowerCase();
      const recModel = (rec.model ?? "").toLowerCase();
      const recType = (rec.type ?? "").toLowerCase();

      let bestMatch: Car | null = null;
      let bestScore = 0;

      for (const dbCar of dbCars) {
        if (usedDbIds.has(dbCar.car_id)) continue;

        let score = 0;
        if (dbCar.brand?.toLowerCase() === recBrand) score += 3;
        if (dbCar.model?.toLowerCase() === recModel) score += 3;
        if (dbCar.type?.toLowerCase() === recType) score += 2;
        if (
          dbCar.fuel_type?.toLowerCase() ===
          (rec.fuel_type ?? "").toLowerCase()
        )
          score += 1;

        if (score > bestScore) {
          bestScore = score;
          bestMatch = dbCar;
        }
      }

      if (bestMatch && bestScore >= 2) {
        usedDbIds.add(bestMatch.car_id);
        const similarity = Math.max(
          0,
          Math.round(100 - (rec.distance ?? 0) * 10)
        );
        matched.push({ ...bestMatch, similarity });
      }
    }

    if (matched.length < 3) return [];
    return matched;
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    console.warn("FastAPI recommendation fallback:", msg);
    return [];
  }
}

function calculateSimilarity(car1: Car, car2: Car): number {
  let score = 0;
  if (car1.brand === car2.brand) score += 30;
  if (car1.type === car2.type) score += 25;
  if (car1.fuel_type === car2.fuel_type) score += 20;
  const priceDiff = Math.abs(car1.price_per_day - car2.price_per_day);
  score += Math.max(0, 15 - (priceDiff / 1000) * 5);
  if (car1.seating_capacity === car2.seating_capacity) score += 10;
  return score;
}
