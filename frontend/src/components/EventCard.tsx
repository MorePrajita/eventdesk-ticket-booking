import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";
import { EventItem } from "../types/api";

interface EventCardProps {
  event: EventItem;
  showDescription?: boolean;
}

function formatDateParts(isoDate: string): { day: string; month: string } {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return { day: "--", month: "---" };
  }
  const day = String(parsed.getDate()).padStart(2, "0");
  const month = parsed
    .toLocaleString("en-US", { month: "short" })
    .toUpperCase();
  return { day, month };
}

function formatPrice(price: number): string {
  if (price <= 0) return "Free";
  return `₹${price.toLocaleString("en-IN")}`;
}

export function EventCard({ event, showDescription = false }: EventCardProps) {
  const { day, month } = formatDateParts(event.date);
  const isSoldOut = event.availableSeats <= 0;
  const formattedAvailable = String(Math.max(event.availableSeats, 0)).padStart(
    2,
    "0"
  );

  return (
    <article className="rounded-2xl bg-white border border-espresso/12 overflow-hidden flex flex-col justify-between shadow-xs">
      <div className="p-5">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-blush/55 border border-mauve/40 flex flex-col items-center justify-center leading-none shrink-0">
            <span className="text-sm font-bold text-espresso">{day}</span>
            <span className="text-[10px] font-semibold tracking-wider text-espresso/75 mt-0.5">
              {month}
            </span>
          </div>

          <span className="px-3 py-1 rounded-full bg-cream border border-espresso/10 text-xs font-semibold text-espresso">
            {formatPrice(event.price)}
          </span>
        </div>

        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-terracotta mb-1">
          Live experience
        </p>
        <h3 className="text-lg font-bold text-espresso leading-snug mb-1.5">
          {event.title}
        </h3>

        <p className="flex items-center gap-1.5 text-xs text-espresso/70 mb-3">
          <MapPin className="w-3.5 h-3.5 text-terracotta shrink-0" />
          <span className="truncate">{event.venue}</span>
        </p>

        {showDescription && (
          <p className="text-xs text-espresso/75 leading-relaxed line-clamp-2">
            {event.description}
          </p>
        )}
      </div>

      <div className="px-5 py-3.5 bg-cream/70 border-t border-espresso/10 flex items-center justify-between gap-3">
        {isSoldOut ? (
          <span className="px-2.5 py-1 rounded-md bg-cream border border-espresso/15 text-[11px] font-semibold tracking-wide text-espresso/70">
            SOLD OUT
          </span>
        ) : (
          <p className="text-xs text-espresso/75">
            <span className="font-bold text-espresso">{formattedAvailable}</span>{" "}
            / {event.totalSeats} seats left
          </p>
        )}

        {isSoldOut ? (
          <button
            type="button"
            disabled
            className="px-3.5 py-1.5 rounded-lg bg-espresso/15 text-espresso/45 text-xs font-medium cursor-not-allowed"
          >
            Sold out
          </button>
        ) : (
          <Link
            to={`/events/${event.id}`}
            className="px-3.5 py-1.5 rounded-lg bg-terracotta text-cream text-xs font-medium hover:opacity-95 transition-opacity"
          >
            Book now
          </Link>
        )}
      </div>
    </article>
  );
}