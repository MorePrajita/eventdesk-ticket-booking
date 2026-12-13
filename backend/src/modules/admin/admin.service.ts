import { UserModel } from "../auth/user.model";
import { BookingModel } from "../bookings/booking.model";
import { EventModel } from "../events/event.model";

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
  role: "USER" | "ADMIN";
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
  status: "CONFIRMED" | "CANCELLED";
  createdAt: string;
}

export class AdminService {
  async getOverview(): Promise<AdminOverviewResponse> {
    const [users, events, confirmedBookings] = await Promise.all([
      UserModel.find().sort({ createdAt: -1 }).exec(),
      EventModel.find().sort({ date: 1 }).exec(),
      BookingModel.find({ status: "CONFIRMED" }).exec(),
    ]);

    const revenueByEvent = new Map<string, number>();
    const soldByEvent = new Map<string, number>();

    let totalRevenue = 0;
    let ticketsSold = 0;

    for (const booking of confirmedBookings) {
      const evId = booking.eventId.toString();
      totalRevenue += booking.totalAmount;
      ticketsSold += booking.quantity;
      revenueByEvent.set(evId, (revenueByEvent.get(evId) ?? 0) + booking.totalAmount);
      soldByEvent.set(evId, (soldByEvent.get(evId) ?? 0) + booking.quantity);
    }

    const eventStats: EventOccupancyStat[] = events.map((ev) => {
      const evId = ev._id.toString();
      const sold = soldByEvent.get(evId) ?? Math.max(ev.totalSeats - ev.availableSeats, 0);
      const occupancyPercent =
        ev.totalSeats > 0 ? Math.round((sold / ev.totalSeats) * 100) : 0;

      return {
        eventId: evId,
        title: ev.title,
        venue: ev.venue,
        date: ev.date.toISOString(),
        price: ev.price,
        totalSeats: ev.totalSeats,
        availableSeats: ev.availableSeats,
        ticketsSold: sold,
        occupancyPercent,
        revenue: revenueByEvent.get(evId) ?? 0,
      };
    });

    const userRows: AdminUserRow[] = users.map((u) => ({
      id: u._id.toString(),
      name: u.name,
      email: u.email,
      role: u.role,
      createdAt: (u as unknown as { createdAt?: Date }).createdAt?.toISOString() ?? new Date().toISOString(),
    }));

    return {
      metrics: {
        totalRevenue,
        ticketsSold,
        totalUsers: users.length,
        totalEvents: events.length,
      },
      eventStats,
      users: userRows,
    };
  }

  async getAllBookings(): Promise<AdminBookingRosterRow[]> {
    const [bookings, users, events] = await Promise.all([
      BookingModel.find().sort({ createdAt: -1 }).exec(),
      UserModel.find().exec(),
      EventModel.find().exec(),
    ]);

    const usersById = new Map(users.map((u) => [u._id.toString(), u]));
    const eventsById = new Map(events.map((e) => [e._id.toString(), e]));

    return bookings.map((b) => {
      const user = usersById.get(b.userId.toString());
      const event = eventsById.get(b.eventId.toString());

      return {
        id: b._id.toString(),
        eventId: b.eventId.toString(),
        eventTitle: event?.title ?? "Deleted Event",
        eventVenue: event?.venue ?? "—",
        eventDate: event?.date ? event.date.toISOString() : "",
        userId: b.userId.toString(),
        userName: user?.name ?? "Unknown User",
        userEmail: user?.email ?? "—",
        quantity: b.quantity,
        totalAmount: b.totalAmount,
        status: b.status,
        createdAt: b.createdAt ? b.createdAt.toISOString() : new Date().toISOString(),
      };
    });
  }
}