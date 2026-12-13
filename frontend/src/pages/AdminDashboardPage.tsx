import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  CalendarDays,
  IndianRupee,
  Ticket,
  Users,
} from "lucide-react";
import { fetchAdminOverview } from "../api/admin";
import { useAuth } from "../context/AuthContext";
import type { AdminOverviewResponse } from "../types/api";

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function AdminDashboardPage() {
  const { token, user } = useAuth();
  const navigate = useNavigate();

  const [overview, setOverview] = useState<AdminOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token || !user) {
      navigate("/login", { state: { from: "/admin/dashboard" }, replace: true });
      return;
    }
    if (user.role !== "ADMIN") {
      setLoading(false);
      setError("Administrator access is required to view this dashboard.");
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);

    fetchAdminOverview(token)
      .then((data) => {
        if (active) setOverview(data);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Could not load dashboard"
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token, user, navigate]);

  const kpis = overview
    ? [
        {
          label: "Total Revenue",
          value: `₹${overview.metrics.totalRevenue.toLocaleString("en-IN")}`,
          sub: "From confirmed bookings",
          icon: IndianRupee,
        },
        {
          label: "Tickets Sold",
          value: overview.metrics.ticketsSold.toLocaleString("en-IN"),
          sub: "Active seats reserved",
          icon: Ticket,
        },
        {
          label: "Total Events",
          value: overview.metrics.totalEvents.toString(),
          sub: "Published on EventDesk",
          icon: CalendarDays,
        },
        {
          label: "Registered Users",
          value: overview.metrics.totalUsers.toString(),
          sub: "Attendees & organizers",
          icon: Users,
        },
      ]
    : [];

  return (
    <main className="max-w-6xl mx-auto px-6 py-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-terracotta mb-1.5">
            Organizer studio · Analytics
          </p>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-espresso">
            Admin Dashboard
          </h1>
          <p className="text-sm text-espresso/75 mt-1">
            Track ticket revenue, seat occupancy across events, and registered
            accounts.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            to="/admin/bookings"
            className="px-4 py-2 rounded-xl bg-white border border-espresso/15 text-xs font-semibold text-espresso hover:bg-blush/25 transition-colors"
          >
            View All Bookings
          </Link>
          <Link
            to="/admin/events/new"
            className="px-4 py-2 rounded-xl bg-terracotta text-cream text-xs font-medium hover:opacity-95 transition-opacity"
          >
            + Create Event
          </Link>
        </div>
      </div>

      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-28 rounded-2xl bg-white/75 border border-espresso/10 animate-pulse"
            />
          ))}
        </div>
      )}

      {!loading && error && (
        <div
          role="alert"
          className="rounded-2xl bg-blush/45 border border-mauve p-5 flex items-start gap-3 text-xs text-espresso"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Unable to load admin dashboard</p>
            <p className="mt-0.5 text-espresso/80">{error}</p>
          </div>
        </div>
      )}

      {!loading && overview && (
        <div className="space-y-8">
          {/* 4 KPI Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {kpis.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="rounded-2xl bg-white border border-espresso/12 p-5 shadow-2xs"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-espresso/65">
                      {item.label}
                    </span>
                    <span className="w-8 h-8 rounded-lg bg-blush/55 border border-mauve/40 flex items-center justify-center text-espresso">
                      <Icon className="w-4 h-4" />
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-espresso leading-none">
                    {item.value}
                  </p>
                  <p className="text-[11px] text-espresso/60 mt-1.5">
                    {item.sub}
                  </p>
                </div>
              );
            })}
          </section>

          {/* Event-wise Seat Occupancy & Revenue */}
          <section className="rounded-2xl bg-white border border-espresso/12 overflow-hidden shadow-2xs">
            <div className="px-6 py-4 border-b border-espresso/10 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-terracotta">
                  Performance breakdown
                </p>
                <h2 className="text-lg font-bold text-espresso">
                  Event-wise occupancy &amp; revenue
                </h2>
              </div>
              <span className="text-xs text-espresso/65">
                {overview.eventStats.length} events
              </span>
            </div>

            {overview.eventStats.length === 0 ? (
              <div className="p-8 text-center text-xs text-espresso/70">
                No events published yet. Create your first event to see live
                analytics.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-cream/65 border-b border-espresso/10 text-[10px] font-bold uppercase tracking-wider text-espresso/65">
                      <th className="py-3 px-6">Event</th>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Seats Sold</th>
                      <th className="py-3 px-4">Occupancy</th>
                      <th className="py-3 px-6 text-right">Revenue</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-espresso/10 text-xs">
                    {overview.eventStats.map((ev) => (
                      <tr key={ev.eventId} className="hover:bg-cream/35">
                        <td className="py-3.5 px-6">
                          <Link
                            to={`/events/${ev.eventId}`}
                            className="font-bold text-espresso hover:underline"
                          >
                            {ev.title}
                          </Link>
                          <p className="text-[11px] text-espresso/60">
                            {ev.venue}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 text-espresso/80 whitespace-nowrap">
                          {formatShortDate(ev.date)}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-espresso whitespace-nowrap">
                          {ev.ticketsSold} / {ev.totalSeats}
                        </td>
                        <td className="py-3.5 px-4 w-48">
                          <div className="flex items-center gap-2.5">
                            <div className="flex-1 h-2 rounded-full bg-cream overflow-hidden border border-espresso/10">
                              <div
                                className="h-full bg-terracotta rounded-full"
                                style={{
                                  width: `${Math.min(ev.occupancyPercent, 100)}%`,
                                }}
                              />
                            </div>
                            <span className="font-semibold text-espresso w-9 text-right">
                              {ev.occupancyPercent}%
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-6 text-right font-bold text-espresso whitespace-nowrap">
                          {ev.revenue === 0
                            ? "₹0"
                            : `₹${ev.revenue.toLocaleString("en-IN")}`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Registered Users & Roles */}
          <section className="rounded-2xl bg-white border border-espresso/12 overflow-hidden shadow-2xs">
            <div className="px-6 py-4 border-b border-espresso/10 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-terracotta">
                  Directory
                </p>
                <h2 className="text-lg font-bold text-espresso">
                  Registered users
                </h2>
              </div>
              <span className="text-xs text-espresso/65">
                {overview.users.length} accounts
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-cream/65 border-b border-espresso/10 text-[10px] font-bold uppercase tracking-wider text-espresso/65">
                    <th className="py-3 px-6">Name</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-6 text-right">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-espresso/10 text-xs">
                  {overview.users.map((account) => (
                    <tr key={account.id} className="hover:bg-cream/35">
                      <td className="py-3.5 px-6 font-bold text-espresso">
                        {account.name}
                      </td>
                      <td className="py-3.5 px-4 text-espresso/75">
                        {account.email}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            account.role === "ADMIN"
                              ? "bg-blush/60 text-espresso border border-mauve/50"
                              : "bg-cream text-espresso/75 border border-espresso/15"
                          }`}
                        >
                          {account.role}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-right text-espresso/65 whitespace-nowrap">
                        {formatShortDate(account.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}