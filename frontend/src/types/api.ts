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