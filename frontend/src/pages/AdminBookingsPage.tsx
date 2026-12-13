import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, Filter, Search, Ticket } from "lucide-react";
import { fetchAdminBookings } from "../api/admin";
import { fetchEvents } from "../api/events";
import { useAuth } from "../context/AuthContext";
import type { AdminBookingRosterRow } from "../types/api";

interface EventItem {
  id: string;
  title: string;
}

function formatShortCode(id: string): string {
  return `ED-${id.slice(-6).toUpperCase()}`;
}

export function AdminBookingsPage() {
  const { token, user } = useAuth();
  const navigate = useNavigate();

  const [bookings, setBookings] = useState<AdminBookingRosterRow[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token || !user) {
      navigate("/login", { state: { from: "/admin/bookings" }, replace: true });
      return;
    }
    if (user.role !== "ADMIN") {
      setLoading(false);
      setError("Administrator access is required to view all bookings.");
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);

    Promise.all([fetchAdminBookings(token), fetchEvents()])
      .then(([roster, allEvents]) => {
        if (!active) return;
        setBookings(roster);
        setEvents(allEvents);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Could not load bookings roster"
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token, user, navigate]);

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((row) => {
      if (selectedEventId !== "ALL" && row.eventId !== selectedEventId) {
        return false;
      }
      if (!q) return true;
      return (
        row.userName.toLowerCase().includes(q) ||
        row.userEmail.toLowerCase().includes(q) ||
        row.eventTitle.toLowerCase().includes(q) ||
        formatShortCode(row.id).toLowerCase().includes(q)
      );
    });
  }, [bookings, selectedEventId, searchQuery]);

  const filteredRevenue = useMemo(
    () =>
      filteredBookings
        .filter((b) => b.status === "CONFIRMED")
        .reduce((sum, b) => sum + b.totalAmount, 0),
    [filteredBookings]
  );

  return (
    <main className="max-w-6xl mx-auto px-6 py-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-terracotta mb-1.5">
            Organizer studio · Attendee roster
          </p>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-espresso">
            All Bookings
          </h1>
          <p className="text-sm text-espresso/75 mt-1">
            Inspect every reservation across events and filter by specific
            experience.
          </p>
        </div>

        {!loading && !error && (
          <div className="text-left sm:text-right shrink-0">
            <p className="text-2xl font-bold text-espresso leading-none">
              ₹{filteredRevenue.toLocaleString("en-IN")}
            </p>
            <p className="text-[11px] text-espresso/65 mt-1">
              confirmed revenue in view
            </p>
          </div>
        )}
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
          <div className="relative sm:w-72">
            <Filter className="w-3.5 h-3.5 text-espresso/55 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              aria-label="Filter bookings by event"
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className="w-full pl-9 pr-8 py-2 rounded-xl bg-white border border-espresso/15 text-xs font-semibold text-espresso focus:outline-none focus:border-terracotta"
            >
              <option value="ALL">All events ({events.length})</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.title}
                </option>
              ))}
            </select>
          </div>

          <div className="relative sm:w-72">
            <Search className="w-3.5 h-3.5 text-espresso/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search attendee name, email or ID"
              aria-label="Search attendee name, email or ID"
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-white border border-espresso/15 text-xs text-espresso placeholder:text-espresso/45 focus:outline-none focus:border-terracotta"
            />
          </div>
        </div>

        {!loading && !error && (
          <p className="text-xs text-espresso/70">
            Showing <span className="font-bold text-espresso">{filteredBookings.length}</span> of{" "}
            {bookings.length} bookings
          </p>
        )}
      </div>

      {loading && (
        <div className="h-64 rounded-2xl bg-white/75 border border-espresso/10 animate-pulse" />
      )}

      {!loading && error && (
        <div
          role="alert"
          className="rounded-2xl bg-blush/45 border border-mauve p-5 flex items-start gap-3 text-xs text-espresso"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Unable to load bookings roster</p>
            <p className="mt-0.5 text-espresso/80">{error}</p>
          </div>
        </div>
      )}

      {!loading && !error && filteredBookings.length === 0 && (
        <div className="rounded-2xl bg-white border border-dashed border-mauve/70 p-10 text-center">
          <div className="w-10 h-10 rounded-xl bg-cream border border-espresso/10 flex items-center justify-center mx-auto mb-3">
            <Ticket className="w-4 h-4 text-terracotta" />
          </div>
          <p className="text-sm font-bold text-espresso mb-1">
            No matching bookings found
          </p>
          <p className="text-xs text-espresso/65 mb-4">
            Try selecting "All events" or clearing your search term.
          </p>
          {(selectedEventId !== "ALL" || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setSelectedEventId("ALL");
                setSearchQuery("");
              }}
              className="px-4 py-2 rounded-lg bg-terracotta text-cream text-xs font-medium cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>
      )}

      {!loading && !error && filteredBookings.length > 0 && (
        <div className="rounded-2xl bg-white border border-espresso/12 overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-cream/65 border-b border-espresso/10 text-[10px] font-bold uppercase tracking-wider text-espresso/65">
                  <th className="py-3 px-6">Booking ID</th>
                  <th className="py-3 px-4">Attendee</th>
                  <th className="py-3 px-4">Event</th>
                  <th className="py-3 px-4 text-center">Tickets</th>
                  <th className="py-3 px-4 text-right">Total</th>
                  <th className="py-3 px-6 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-espresso/10 text-xs">
                {filteredBookings.map((row) => {
                  const isConfirmed = row.status === "CONFIRMED";
                  return (
                    <tr key={row.id} className="hover:bg-cream/35">
                      <td className="py-3.5 px-6 font-bold text-espresso whitespace-nowrap">
                        {formatShortCode(row.id)}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-espresso">{row.userName}</p>
                        <p className="text-[11px] text-espresso/65">
                          {row.userEmail}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-espresso">
                          {row.eventTitle}
                        </p>
                        <p className="text-[11px] text-espresso/60">
                          {row.eventVenue}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-center font-bold text-espresso">
                        {row.quantity}
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-espresso whitespace-nowrap">
                        {row.totalAmount === 0
                          ? "Free"
                          : `₹${row.totalAmount.toLocaleString("en-IN")}`}
                      </td>
                      <td className="py-3.5 px-6 text-right whitespace-nowrap">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            isConfirmed
                              ? "bg-blush/50 text-espresso border border-mauve/45"
                              : "bg-cream text-espresso/60 border border-espresso/15"
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  );
}