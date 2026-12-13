import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MapPin, Ticket } from "lucide-react";
import { cancelBooking, fetchMyBookings } from "../api/bookings";
import { fetchEvents } from "../api/events";
import { useAuth } from "../context/AuthContext";
import type { BookingItem, EventItem } from "../types/api";

type BookingsTab = "UPCOMING" | "PAST_CANCELLED";

function formatShortDate(isoDate?: string): { day: string; month: string } {
  if (!isoDate) return { day: "--", month: "---" };
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return { day: "--", month: "---" };
  return {
    day: String(d.getDate()).padStart(2, "0"),
    month: d.toLocaleString("en-US", { month: "short" }).toUpperCase(),
  };
}

function formatCode(id: string): string {
  return `ED-${id.slice(-6).toUpperCase()}`;
}

export function MyBookingsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [eventsById, setEventsById] = useState<Record<string, EventItem>>({});
  const [activeTab, setActiveTab] = useState<BookingsTab>("UPCOMING");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      navigate("/login", { state: { from: "/bookings/me" }, replace: true });
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);

    Promise.all([fetchMyBookings(token), fetchEvents()])
      .then(([userBookings, allEvents]) => {
        if (!active) return;
        const map: Record<string, EventItem> = {};
        for (const ev of allEvents) {
          map[ev.id] = ev;
        }
        setEventsById(map);
        setBookings(userBookings);
      })
      .catch((err) => {
        if (!active) return;
        const msg =
          err instanceof Error ? err.message : "Could not load your bookings";
        if (msg.toLowerCase().includes("unauthorized") || msg.includes("401")) {
          logout();
          navigate("/login", { state: { from: "/bookings/me" }, replace: true });
          return;
        }
        setError(msg);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const upcomingBookings = useMemo(
    () => bookings.filter((b) => b.status === "CONFIRMED"),
    [bookings]
  );

  const pastOrCancelledBookings = useMemo(
    () => bookings.filter((b) => b.status === "CANCELLED"),
    [bookings]
  );

  const visibleBookings =
    activeTab === "UPCOMING" ? upcomingBookings : pastOrCancelledBookings;

  const handleCancel = async (bookingId: string) => {
    if (!token) return;
    setCancellingId(bookingId);
    setError(null);

    try {
      const updated = await cancelBooking(token, bookingId);
      setBookings((prev) =>
        prev.map((item) => (item.id === bookingId ? updated : item))
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to cancel this booking"
      );
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <main className="max-w-4xl mx-auto px-6 py-10">
      {/* Centered Header */}
      <div className="text-center mb-8">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-terracotta mb-1.5">
          Your plans, all in one place
        </p>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-espresso">
          My bookings
        </h1>
        <p className="text-sm text-espresso/70 mt-1">
          View your tickets and manage upcoming reservations.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-6 border-b border-espresso/12 mb-6">
        <button
          type="button"
          onClick={() => setActiveTab("UPCOMING")}
          className={`pb-3 text-xs font-semibold flex items-center gap-2 border-b-2 transition-colors cursor-pointer ${
            activeTab === "UPCOMING"
              ? "border-espresso text-espresso"
              : "border-transparent text-espresso/60 hover:text-espresso"
          }`}
        >
          <span>Upcoming</span>
          <span className="px-1.5 py-0.5 rounded-full bg-cream border border-espresso/15 text-[10px] font-bold text-espresso">
            {upcomingBookings.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("PAST_CANCELLED")}
          className={`pb-3 text-xs font-semibold flex items-center gap-2 border-b-2 transition-colors cursor-pointer ${
            activeTab === "PAST_CANCELLED"
              ? "border-espresso text-espresso"
              : "border-transparent text-espresso/60 hover:text-espresso"
          }`}
        >
          <span>Past &amp; cancelled</span>
          <span className="px-1.5 py-0.5 rounded-full bg-cream border border-espresso/15 text-[10px] font-bold text-espresso/75">
            {pastOrCancelledBookings.length}
          </span>
        </button>
      </div>

      {/* Error Banner */}
      {error && (
        <div
          role="alert"
          className="mb-5 rounded-xl bg-blush/45 border border-mauve px-4 py-3 text-xs text-espresso font-medium"
        >
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-36 rounded-2xl bg-white/75 border border-espresso/10 animate-pulse"
            />
          ))}
        </div>
      )}

      {/* Ticket Cards */}
      {!loading && visibleBookings.length > 0 && (
        <div className="space-y-4">
          {visibleBookings.map((booking) => {
            const event = eventsById[booking.eventId];
            const isConfirmed = booking.status === "CONFIRMED";
            const { day, month } = formatShortDate(event?.date);
            const guestsLabel = `${booking.quantity} ${
              booking.quantity === 1 ? "guest" : "guests"
            }`;
            const formattedGuests = String(booking.quantity).padStart(2, "0");

            return (
              <article
                key={booking.id}
                className={`rounded-2xl bg-white border border-espresso/12 overflow-hidden flex flex-col sm:flex-row shadow-2xs ${
                  !isConfirmed ? "opacity-80" : ""
                }`}
              >
                {/* Left Date Block */}
                <div
                  className={`sm:w-24 py-3 sm:py-0 px-4 flex sm:flex-col items-center justify-center gap-1.5 shrink-0 ${
                    isConfirmed
                      ? "bg-blush/70 text-espresso"
                      : "bg-cream text-espresso/65"
                  }`}
                >
                  <span className="text-xl font-bold leading-none">{day}</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider">
                    {month}
                  </span>
                </div>

                {/* Main Ticket Body */}
                <div className="flex-1 p-5 flex flex-col justify-between sm:border-r sm:border-dashed sm:border-mauve/55">
                  <div className="flex items-start justify-between gap-3 pb-3 border-b border-espresso/10">
                    <div>
                      <h2 className="text-base font-bold text-espresso">
                        {event ? event.title : `Event ${booking.eventId.slice(-6)}`}
                      </h2>
                      {event?.venue && (
                        <p className="flex items-center gap-1 text-xs text-espresso/65 mt-0.5">
                          <MapPin className="w-3 h-3 text-terracotta shrink-0" />
                          <span>{event.venue}</span>
                        </p>
                      )}
                    </div>

                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider shrink-0 ${
                        isConfirmed
                          ? "bg-blush/45 text-espresso border border-mauve/40"
                          : "bg-cream text-espresso/60 border border-espresso/15"
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  <div className="pt-3 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-6 text-xs">
                      <div>
                        <p className="text-[9px] font-semibold uppercase tracking-wider text-espresso/50">
                          Booking ID
                        </p>
                        <p className="font-bold text-espresso mt-0.5">
                          {formatCode(booking.id)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[9px] font-semibold uppercase tracking-wider text-espresso/50">
                          Tickets
                        </p>
                        <p className="font-bold text-espresso mt-0.5">
                          {guestsLabel}
                        </p>
                      </div>
                      <div>
                        <p className="text-[9px] font-semibold uppercase tracking-wider text-espresso/50">
                          Total Paid
                        </p>
                        <p className="font-bold text-espresso mt-0.5">
                          {booking.totalAmount === 0
                            ? "Free"
                            : `₹${booking.totalAmount.toLocaleString("en-IN")}`}
                        </p>
                      </div>
                    </div>

                    {isConfirmed && (
                      <button
                        type="button"
                        disabled={cancellingId === booking.id}
                        onClick={() => void handleCancel(booking.id)}
                        className="px-3.5 py-1.5 rounded-lg border border-espresso/20 bg-white text-xs font-medium text-espresso hover:bg-cream disabled:opacity-50 transition-colors cursor-pointer"
                      >
                        {cancellingId === booking.id
                          ? "Cancelling..."
                          : "Cancel booking"}
                      </button>
                    )}
                  </div>
                </div>

                {/* Right Perforated Admit Stub */}
                <div className="sm:w-24 px-5 py-3 sm:py-0 bg-cream/35 flex sm:flex-col items-center justify-between sm:justify-center gap-1 shrink-0">
                  <Ticket className="w-4 h-4 text-terracotta" />
                  <span className="text-[9px] font-semibold uppercase tracking-widest text-espresso/55">
                    Admit
                  </span>
                  <span className="text-base font-bold text-espresso leading-none">
                    {formattedGuests}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Empty State Card */}
      {!loading && (
        <div className="mt-6 rounded-2xl bg-white/70 border border-dashed border-mauve/70 px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-9 h-9 rounded-lg bg-cream border border-espresso/10 flex items-center justify-center shrink-0">
              <Ticket className="w-4 h-4 text-terracotta" />
            </div>
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-widest text-espresso/50">
                Empty state
              </p>
              <p className="text-sm font-bold text-espresso">
                {visibleBookings.length === 0
                  ? activeTab === "UPCOMING"
                    ? "No upcoming bookings here"
                    : "No past or cancelled bookings"
                  : "No more bookings here"}
              </p>
              <p className="text-xs text-espresso/65">
                When you reserve an event, your ticket will appear here.
              </p>
            </div>
          </div>

          <Link
            to="/events"
            className="px-4 py-2 rounded-lg bg-terracotta text-cream text-xs font-medium hover:opacity-95 transition-opacity self-start sm:self-auto shrink-0"
          >
            Explore events
          </Link>
        </div>
      )}
    </main>
  );
}