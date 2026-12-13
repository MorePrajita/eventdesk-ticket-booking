export type UserRole = "USER" | "ADMIN";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface EventItem {
  id: string;
  title: string;
  description: string;
  venue: string;
  date: string;
  price: number;
  totalSeats: number;
  availableSeats: number;
  createdBy: string;
}

export type BookingStatus = "CONFIRMED" | "CANCELLED";

export interface BookingItem {
  id: string;
  eventId: string;
  userId: string;
  quantity: number;
  totalAmount: number;
  status: BookingStatus;
}