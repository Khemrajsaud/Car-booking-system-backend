import pool from "../src/db/db.js";

const cars = [
  {
    car_id: "VHC-001",
    brand: "Toyota",
    model: "RAV4",
    type: "SUV",
    year: 2024,
    price_per_day: 5500,
    fuel_type: "Petrol",
    image: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&auto=format&fit=crop",
    seating_capacity: 5,
    location: "Kathmandu",
    description: "A reliable and spacious SUV perfect for family trips and city driving.",
  },
  {
    car_id: "VHC-002",
    brand: "Honda",
    model: "City",
    type: "Sedan",
    year: 2023,
    price_per_day: 4000,
    fuel_type: "Petrol",
    image: "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800&auto=format&fit=crop",
    seating_capacity: 5,
    location: "Pokhara",
    description: "Comfortable sedan with great fuel efficiency for urban commutes.",
  },
  {
    car_id: "VHC-003",
    brand: "Tata",
    model: "Nexon EV",
    type: "Electric",
    year: 2024,
    price_per_day: 4500,
    fuel_type: "Electric",
    image: "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=800&auto=format&fit=crop",
    seating_capacity: 5,
    location: "Kathmandu",
    description: "Eco-friendly electric vehicle with zero emissions and low running cost.",
  },
  {
    car_id: "VHC-004",
    brand: "Hyundai",
    model: "i10",
    type: "Hatchback",
    year: 2023,
    price_per_day: 3000,
    fuel_type: "Petrol",
    image: "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=800&auto=format&fit=crop",
    seating_capacity: 4,
    location: "Lalitpur",
    description: "Compact and nimble hatchback ideal for city traffic.",
  },
  {
    car_id: "VHC-005",
    brand: "Mahindra",
    model: "Thar",
    type: "SUV",
    year: 2024,
    price_per_day: 7000,
    fuel_type: "Diesel",
    image: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&auto=format&fit=crop",
    seating_capacity: 4,
    location: "Bhairahawa",
    description: "Rugged off-road SUV built for adventure and tough terrain.",
  },
];

async function seed() {
  try {
    for (const car of cars) {
      await pool.query(
        `INSERT INTO cars (car_id, brand, model, type, year, price_per_day, fuel_type, image, seating_capacity, location, description, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NOW())
         ON CONFLICT (car_id) DO UPDATE SET
           brand = EXCLUDED.brand,
           model = EXCLUDED.model,
           type = EXCLUDED.type,
           year = EXCLUDED.year,
           price_per_day = EXCLUDED.price_per_day,
           fuel_type = EXCLUDED.fuel_type,
           image = EXCLUDED.image,
           seating_capacity = EXCLUDED.seating_capacity,
           location = EXCLUDED.location,
           description = EXCLUDED.description`,
        [
          car.car_id, car.brand, car.model, car.type, car.year,
          car.price_per_day, car.fuel_type, car.image, car.seating_capacity,
          car.location, car.description,
        ]
      );
    }
    console.log(`✅ Seeded ${cars.length} cars`);
  } catch (err) {
    console.error("❌ Seed error:", err);
    process.exit(1);
  } finally {
    pool.end();
  }
}

seed();
