// ─── Database entity shapes ────────────────────────────────────────────────

export interface Car {
  car_id: string;
  brand: string;
  model: string;
  type: string;
  year: number;
  price_per_day: number;
  fuel_type: string;
  image: string | null;
  seating_capacity: number;
  location: string;
  description: string | null;
  created_at: string;
}

export interface CarWithSimilarity extends Car {
  similarity: number;
}

export type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed";

export interface Booking {
  booking_id: string;
  user_id: string;
  car_id: string;
  start_date: string;
  end_date: string;
  total_price: number;
  status: BookingStatus;
  created_at: string;
}

export interface BookingWithDetails extends Booking {
  brand: string;
  model: string;
  type: string;
  image: string | null;
  fuel_type: string;
  seating_capacity: number;
  location: string;
}

export interface BookingWithUserDetails extends BookingWithDetails {
  price_per_day: number;
  user_name: string;
  user_email: string;
}

export type UserRole = "user" | "owner" | "admin";

export interface User {
  user_id: string;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  created_at: string;
}

export interface AuthUser {
  user_id: string;
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
}

// ─── API request / response payloads ───────────────────────────────────────

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  token: string;
  user: AuthUser;
}

export interface SignupRequest {
  name: string;
  email: string;
  password: string;
  phone: string;
  role?: UserRole;
  invite_code?: string;
}

export interface SignupResponse {
  message: string;
  user: Omit<User, "password">;
}

export interface CreateBookingRequest {
  user_id: string;
  car_id: string;
  start_date: string;
  end_date: string;
}

export interface CreateBookingResponse {
  message: string;
  booking: Booking;
}

export interface UpdateBookingStatusRequest {
  status: BookingStatus;
}

export interface UpdateBookingStatusResponse {
  message: string;
  booking: Booking;
}

export interface AddCarRequest {
  car_id: string;
  brand: string;
  model: string;
  type: string;
  year: number | string;
  price_per_day: number | string;
  fuel_type: string;
  seating_capacity: number | string;
  location: string;
  description: string;
}

export interface AddCarResponse {
  message: string;
  car: Car;
}

// ─── Express augmentation (backend only) ────────────────────────────────────

export interface JwtPayload {
  user_id: string;
  role: UserRole;
}
