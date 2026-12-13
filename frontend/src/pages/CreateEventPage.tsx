import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, ArrowLeft, CalendarPlus } from "lucide-react";
import { createEvent } from "../api/events";
import { useAuth } from "../context/AuthContext";

export function CreateEventPage() {
  const { token, user } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [venue, setVenue] = useState("");
  const [date, setDate] = useState("");
  const [price, setPrice] = useState("0");
  const [totalSeats, setTotalSeats] = useState("50");

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!token || !user) {
    return (
      <main className="max-w-xl mx-auto px-6 py-14">
        <div className="rounded-2xl bg-white border border-espresso/12 p-8 text-center">
          <h1 className="text-xl font-bold text-espresso mb-2">
            Admin sign in required
          </h1>
          <p className="text-xs text-espresso/70 mb-5">
            Please sign in with an ADMIN account to publish new events.
          </p>
          <Link
            to="/login"
            state={{ from: "/admin/events/new" }}
            className="inline-block px-4 py-2 rounded-lg bg-terracotta text-cream text-xs font-medium"
          >
            Sign in
          </Link>
        </div>
      </main>
    );
  }

  if (user.role !== "ADMIN") {
    return (
      <main className="max-w-xl mx-auto px-6 py-14">
        <div
          role="alert"
          className="rounded-2xl bg-white border border-mauve p-8 text-center"
        >
          <p className="text-[10px] font-semibold uppercase tracking-widest text-terracotta mb-1">
            Restricted access
          </p>
          <h1 className="text-xl font-bold text-espresso mb-2">
            Only administrators can create events
          </h1>
          <p className="text-xs text-espresso/70 mb-5">
            Your account has the USER role, which can browse events and manage
            ticket bookings.
          </p>
          <Link
            to="/events"
            className="inline-block px-4 py-2 rounded-lg bg-terracotta text-cream text-xs font-medium"
          >
            Back to events
          </Link>
        </div>
      </main>
    );
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    const parsedPrice = Number(price);
    const parsedSeats = Number(totalSeats);

    if (!title.trim()) {
      setErrorMessage("Event title is required.");
      return;
    }
    if (!description.trim()) {
      setErrorMessage("Event description is required.");
      return;
    }
    if (!venue.trim()) {
      setErrorMessage("Venue is required.");
      return;
    }
    if (!date || Number.isNaN(new Date(date).getTime())) {
      setErrorMessage("Please choose a valid event date.");
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setErrorMessage("Price must be 0 (for free) or a positive number.");
      return;
    }
    if (!Number.isInteger(parsedSeats) || parsedSeats < 1) {
      setErrorMessage("Total seats must be a whole number of at least 1.");
      return;
    }

    setSubmitting(true);
    try {
      const created = await createEvent(token, {
        title: title.trim(),
        description: description.trim(),
        venue: venue.trim(),
        date: new Date(date).toISOString(),
        price: parsedPrice,
        totalSeats: parsedSeats,
      });

      navigate(`/events/${created.id}`, { replace: true });
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not create event"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-3xl mx-auto px-6 py-10">
      <Link
        to="/events"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-espresso/75 hover:text-espresso mb-6"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to events</span>
      </Link>

      <div className="rounded-2xl bg-white border border-espresso/12 p-6 sm:p-8 shadow-xs">
        <div className="flex items-center gap-2.5 mb-2">
          <span className="w-8 h-8 rounded-lg bg-blush/60 border border-mauve/40 flex items-center justify-center">
            <CalendarPlus className="w-4 h-4 text-espresso" />
          </span>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-terracotta">
              Organizer studio · Admin
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-espresso">
              Create a new event
            </h1>
          </div>
        </div>

        <p className="text-xs text-espresso/70 mb-6">
          Publish a live event with ticket pricing and seat capacity. Available
          seats will start equal to total seats.
        </p>

        {errorMessage && (
          <div
            role="alert"
            className="mb-5 rounded-xl bg-blush/45 border border-mauve px-4 py-3 flex items-start gap-2.5 text-xs text-espresso"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div>
            <label
              htmlFor="event-title"
              className="block text-xs font-semibold text-espresso mb-1.5"
            >
              Event title
            </label>
            <input
              id="event-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Acoustic Nights in Kolhapur"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-espresso/15 text-sm text-espresso placeholder:text-espresso/40 focus:outline-none focus:border-terracotta"
            />
          </div>

          <div>
            <label
              htmlFor="event-description"
              className="block text-xs font-semibold text-espresso mb-1.5"
            >
              Description
            </label>
            <textarea
              id="event-description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Share what attendees can expect, lineup or session details, and atmosphere."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-espresso/15 text-sm text-espresso placeholder:text-espresso/40 focus:outline-none focus:border-terracotta"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="event-venue"
                className="block text-xs font-semibold text-espresso mb-1.5"
              >
                Venue
              </label>
              <input
                id="event-venue"
                type="text"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                placeholder="Keshavrao Bhosale Natyagruha"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-espresso/15 text-sm text-espresso placeholder:text-espresso/40 focus:outline-none focus:border-terracotta"
              />
            </div>

            <div>
              <label
                htmlFor="event-date"
                className="block text-xs font-semibold text-espresso mb-1.5"
              >
                Date &amp; time
              </label>
              <input
                id="event-date"
                type="datetime-local"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-espresso/15 text-sm text-espresso focus:outline-none focus:border-terracotta"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="event-price"
                className="block text-xs font-semibold text-espresso mb-1.5"
              >
                Ticket price (₹, enter 0 for Free)
              </label>
              <input
                id="event-price"
                type="number"
                min={0}
                step="any"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-espresso/15 text-sm text-espresso focus:outline-none focus:border-terracotta"
              />
            </div>

            <div>
              <label
                htmlFor="event-seats"
                className="block text-xs font-semibold text-espresso mb-1.5"
              >
                Total seats
              </label>
              <input
                id="event-seats"
                type="number"
                min={1}
                step={1}
                value={totalSeats}
                onChange={(e) => setTotalSeats(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-espresso/15 text-sm text-espresso focus:outline-none focus:border-terracotta"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <Link
              to="/events"
              className="px-4 py-2.5 rounded-xl border border-espresso/15 text-xs font-semibold text-espresso/80 hover:text-espresso"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl bg-terracotta text-cream text-sm font-medium hover:opacity-95 disabled:opacity-60 transition-opacity cursor-pointer"
            >
              {submitting ? "Publishing event..." : "Publish event →"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}