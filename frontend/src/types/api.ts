export type UserRole = "USER" | "ADMIN";
export type BookingStatus = "CONFIRMED" | "CANCELLED";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface EventItem {
  id: string;
  title: string;
  description?: string;
  category?: string;
  venue: string;
  date: string;
  price: number;
  totalSeats: number;
  availableSeats: number;
  imageUrl?: string;
  createdBy?: string;
}

export interface BookingItem {
  id: string;
  eventId: string;
  userId: string;
  quantity: number;
  totalAmount: number;
  status: BookingStatus;
  createdAt: string;
  event?: EventItem;
}

export interface EventOccupancyStat {
  eventId: string;
  title: string;
  venue: string;
  date: string;
  price: number;
  totalSeats: number;
  availableSeats: number;
  ticketsSold: number;
  occupancyPercent: number;
  revenue: number;
}

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface AdminOverviewResponse {
  metrics: {
    totalRevenue: number;
    ticketsSold: number;
    totalUsers: number;
    totalEvents: number;
  };
  eventStats: EventOccupancyStat[];
  users: AdminUserRow[];
}

export interface AdminBookingRosterRow {
  id: string;
  eventId: string;
  eventTitle: string;
  eventVenue: string;
  eventDate: string;
  userId: string;
  userName: string;
  userEmail: string;
  quantity: number;
  totalAmount: number;
  status: BookingStatus;
  createdAt: string;
}