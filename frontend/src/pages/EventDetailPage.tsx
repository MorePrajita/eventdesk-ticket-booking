import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  MapPin,
  Ticket,
  Users,
} from "lucide-react";
import { createBooking } from "../api/bookings";
import { fetchEventById } from "../api/events";
import { useAuth } from "../context/AuthContext";
import type { BookingItem, EventItem } from "../types/api";

function formatFullDate(isoDate: string): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatPrice(amount: number): string {
  if (amount <= 0) return "Free";
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [quantity, setQuantity] = useState<number>(1);
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingItem | null>(
    null
  );

  useEffect(() => {
    if (!id) {
      setError("Invalid event link.");
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);

    fetchEventById(id)
      .then((data) => {
        if (!active) return;
        setEvent(data);
        setQuantity(data.availableSeats > 0 ? 1 : 0);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Could not load event");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleBookSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!event) return;

    if (!token || !user) {
      navigate("/login", {
        state: { from: location.pathname },
      });
      return;
    }

    setBookingError(null);
    setConfirmedBooking(null);

    if (!Number.isInteger(quantity) || quantity < 1) {
      setBookingError("Please select at least 1 ticket.");
      return;
    }

    if (quantity > event.availableSeats) {
      setBookingError(
        `Only ${event.availableSeats} ${
          event.availableSeats === 1 ? "seat is" : "seats are"
        } available.`
      );
      return;
    }

    setSubmitting(true);
    try {
      const booking = await createBooking(token, event.id, quantity);
      setConfirmedBooking(booking);
      setEvent((prev) =>
        prev
          ? {
              ...prev,
              availableSeats: Math.max(prev.availableSeats - quantity, 0),
            }
          : prev
      );
      setQuantity(1);
    } catch (err) {
      setBookingError(
        err instanceof Error ? err.message : "Unable to complete booking"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-6xl mx-auto px-6 py-10">
      <Link
        to="/events"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-espresso/75 hover:text-espresso mb-6"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to all events</span>
      </Link>

      {loading && (
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 h-72 rounded-2xl bg-white/75 border border-espresso/10 animate-pulse" />
          <div className="lg:col-span-5 h-72 rounded-2xl bg-white/75 border border-espresso/10 animate-pulse" />
        </div>
      )}

      {!loading && (error || !event) && (
        <div className="rounded-2xl bg-white border border-espresso/15 p-8 text-center max-w-lg mx-auto">
          <p className="text-lg font-bold text-espresso mb-1">
            Event not found
          </p>
          <p className="text-xs text-espresso/70 mb-5">
            {error || "This event may have been removed or the link is invalid."}
          </p>
          <Link
            to="/events"
            className="inline-block px-4 py-2 rounded-lg bg-terracotta text-cream text-xs font-medium"
          >
            Browse events
          </Link>
        </div>
      )}

      {!loading && event && (
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Left Event Details Column */}
          <section className="lg:col-span-7 rounded-2xl bg-white border border-espresso/12 p-6 sm:p-8 shadow-2xs">
            <div className="flex items-center justify-between gap-3 mb-4">
              <span className="px-3 py-1 rounded-full bg-blush/55 border border-mauve/40 text-[11px] font-bold uppercase tracking-wider text-espresso">
                Live experience
              </span>
              <span className="px-3.5 py-1 rounded-full bg-cream border border-espresso/12 text-sm font-bold text-espresso">
                {formatPrice(event.price)}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-espresso mb-4">
              {event.title}
            </h1>

            <p className="text-sm text-espresso/80 leading-relaxed whitespace-pre-line mb-6 pb-6 border-b border-espresso/10">
              {event.description}
            </p>

            <dl className="grid sm:grid-cols-3 gap-4 text-xs">
              <div className="rounded-xl bg-cream/75 border border-espresso/10 p-3.5">
                <dt className="flex items-center gap-1.5 font-semibold uppercase tracking-wider text-[10px] text-terracotta mb-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Date</span>
                </dt>
                <dd className="font-bold text-espresso">
                  {formatFullDate(event.date)}
                </dd>
              </div>

              <div className="rounded-xl bg-cream/75 border border-espresso/10 p-3.5">
                <dt className="flex items-center gap-1.5 font-semibold uppercase tracking-wider text-[10px] text-terracotta mb-1">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Venue</span>
                </dt>
                <dd className="font-bold text-espresso">{event.venue}</dd>
              </div>

              <div className="rounded-xl bg-cream/75 border border-espresso/10 p-3.5">
                <dt className="flex items-center gap-1.5 font-semibold uppercase tracking-wider text-[10px] text-terracotta mb-1">
                  <Users className="w-3.5 h-3.5" />
                  <span>Availability</span>
                </dt>
                <dd className="font-bold text-espresso">
                  {event.availableSeats > 0
                    ? `${event.availableSeats} / ${event.totalSeats} left`
                    : "Sold out"}
                </dd>
              </div>
            </dl>
          </section>

          {/* Right Ticket Booking Card */}
          <aside className="lg:col-span-5 rounded-2xl bg-white border border-espresso/12 p-6 sm:p-7 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Ticket className="w-4 h-4 text-terracotta" />
                <h2 className="text-lg font-bold text-espresso">
                  Reserve tickets
                </h2>
              </div>
              {event.availableSeats <= 0 && (
                <span className="px-2.5 py-0.5 rounded-md bg-blush/50 border border-mauve/50 text-[10px] font-bold uppercase tracking-wider text-espresso">
                  Sold out
                </span>
              )}
            </div>

            {confirmedBooking && (
              <div
                role="status"
                className="mb-5 rounded-xl bg-cream border border-terracotta/40 p-4 text-xs text-espresso"
              >
                <div className="flex items-center gap-2 font-bold mb-1">
                  <CheckCircle2 className="w-4 h-4 text-terracotta shrink-0" />
                  <span>Booking confirmed!</span>
                </div>
                <p className="text-espresso/75 mb-2.5">
                  Reserved {confirmedBooking.quantity}{" "}
                  {confirmedBooking.quantity === 1 ? "ticket" : "tickets"} for{" "}
                  <span className="font-semibold text-espresso">
                    {formatPrice(confirmedBooking.totalAmount)}
                  </span>
                  .
                </p>
                <Link
                  to="/bookings/me"
                  className="inline-block font-semibold text-espresso underline underline-offset-2"
                >
                  View in My Bookings →
                </Link>
              </div>
            )}

            {bookingError && (
              <div
                role="alert"
                className="mb-5 rounded-xl bg-blush/45 border border-mauve px-3.5 py-3 flex items-start gap-2.5 text-xs text-espresso"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{bookingError}</span>
              </div>
            )}

            {event.availableSeats <= 0 ? (
              <div className="rounded-xl bg-cream/80 border border-espresso/12 p-5 text-center">
                <p className="text-sm font-bold text-espresso mb-1">
                  All seats for this event are booked
                </p>
                <p className="text-xs text-espresso/70">
                  Check back later in case a booking is cancelled, or explore
                  other upcoming events.
                </p>
              </div>
            ) : (
              <form
                onSubmit={(e) => void handleBookSubmit(e)}
                className="space-y-4"
              >
                <div>
                  <label
                    htmlFor="ticket-quantity"
                    className="block text-xs font-semibold text-espresso mb-1.5"
                  >
                    Number of tickets (max {event.availableSeats})
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={submitting || quantity <= 1}
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease ticket quantity"
                      className="w-10 h-10 rounded-xl bg-cream border border-espresso/15 font-bold text-espresso disabled:opacity-40 cursor-pointer"
                    >
                      −
                    </button>
                    <input
                      id="ticket-quantity"
                      type="number"
                      min={1}
                      max={event.availableSeats}
                      step={1}
                      value={quantity}
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10);
                        setQuantity(Number.isNaN(val) ? 1 : val);
                      }}
                      className="flex-1 text-center py-2 rounded-xl bg-white border border-espresso/15 text-sm font-bold text-espresso focus:outline-none focus:border-terracotta"
                    />
                    <button
                      type="button"
                      disabled={submitting || quantity >= event.availableSeats}
                      onClick={() =>
                        setQuantity((q) =>
                          Math.min(event.availableSeats, q + 1)
                        )
                      }
                      aria-label="Increase ticket quantity"
                      className="w-10 h-10 rounded-xl bg-cream border border-espresso/15 font-bold text-espresso disabled:opacity-40 cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="rounded-xl bg-cream/75 border border-espresso/10 p-4 space-y-2 text-xs">
                  <div className="flex items-center justify-between text-espresso/75">
                    <span>Price per ticket</span>
                    <span className="font-semibold text-espresso">
                      {formatPrice(event.price)}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-espresso/10 flex items-center justify-between text-sm font-bold text-espresso">
                    <span>Total amount</span>
                    <span>{formatPrice(event.price * quantity)}</span>
                  </div>
                </div>

                {!token || !user ? (
                  <div className="space-y-2.5">
                    <p className="text-xs text-espresso/70">
                      Sign in with your account to reserve tickets.
                    </p>
                    <Link
                      to="/login"
                      state={{ from: location.pathname }}
                      className="block w-full text-center py-2.5 px-4 rounded-xl bg-terracotta text-cream text-sm font-medium hover:opacity-95 transition-opacity"
                    >
                      Sign in to book →
                    </Link>
                  </div>
                ) : (
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-2.5 px-4 rounded-xl bg-terracotta text-cream text-sm font-medium hover:opacity-95 disabled:opacity-60 transition-opacity cursor-pointer"
                  >
                    {submitting
                      ? "Confirming booking..."
                      : `Confirm booking · ${formatPrice(event.price * quantity)}`}
                  </button>
                )}
              </form>
            )}
          </aside>
        </div>
      )}
    </main>
  );
}