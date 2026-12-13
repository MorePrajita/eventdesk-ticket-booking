import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { fetchEvents } from "../api/events";
import { EventCard } from "../components/EventCard";
import { EventItem } from "../types/api";

const PREVIEW_EVENTS: EventItem[] = [
  {
    id: "preview-1",
    title: "An Evening of Sufi",
    description: "Soul-stirring acoustic vocals and poetry.",
    venue: "Royal Opera House, Mumbai",
    date: "2026-10-18T18:30:00.000Z",
    price: 499,
    totalSeats: 100,
    availableSeats: 18,
    createdBy: "admin",
  },
  {
    id: "preview-2",
    title: "The Punchline Club",
    description: "Stand-up comedy showcase.",
    venue: "The Habitat, Mumbai",
    date: "2026-10-24T19:00:00.000Z",
    price: 799,
    totalSeats: 120,
    availableSeats: 42,
    createdBy: "admin",
  },
  {
    id: "preview-3",
    title: "Clay & Chai Workshop",
    description: "Hands-on pottery and warm chai.",
    venue: "Artisans', Kala Ghoda",
    date: "2026-11-02T16:00:00.000Z",
    price: 1299,
    totalSeats: 24,
    availableSeats: 6,
    createdBy: "admin",
  },
];

const STEPS = [
  {
    num: "01",
    title: "Discover Events",
    copy: "Browse curated local experiences.",
  },
  {
    num: "02",
    title: "Pick Your Seats",
    copy: "Choose your tickets in a few taps.",
  },
  {
    num: "03",
    title: "Instant Confirmation",
    copy: "Your booking is ready right away.",
  },
];

export function LandingPage() {
  const [featuredEvents, setFeaturedEvents] = useState<EventItem[]>(PREVIEW_EVENTS);

  useEffect(() => {
    let active = true;
    fetchEvents()
      .then((events) => {
        if (active && events.length > 0) {
          setFeaturedEvents(events.slice(0, 3));
        }
      })
      .catch(() => {
        // Keep preview cards if API is unreachable on landing view
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* Hero Band */}
      <section className="bg-cream py-14 md:py-16 border-b border-espresso/10">
        <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-12 gap-10 items-center">
          <div className="md:col-span-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-terracotta mb-3">
              Local experiences, thoughtfully curated
            </p>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-espresso leading-[1.1] mb-4">
              Curated live experiences, booked in seconds.
            </h1>
            <p className="text-base text-espresso/75 leading-relaxed max-w-lg mb-7">
              EventDesk connects you with standout local concerts, creative
              workshops and intimate performances—without the endless scroll.
            </p>

            <div className="flex flex-wrap items-center gap-3 mb-6">
              <Link
                to="/events"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-terracotta text-cream text-sm font-medium hover:opacity-95 transition-opacity"
              >
                <span>Browse Events</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/register"
                className="px-5 py-2.5 rounded-lg bg-white border border-espresso/15 text-espresso text-sm font-medium hover:bg-cream transition-colors"
              >
                Create Account
              </Link>
            </div>

            <p className="text-xs text-espresso/70">
              <span className="font-bold text-espresso">24</span> events this
              month <span className="mx-2 text-mauve">•</span>
              <span className="font-bold text-espresso">Instant</span> booking
              confirmation
            </p>
          </div>

          {/* Right Blush Stack Preview */}
          <div className="md:col-span-6 flex justify-center md:justify-end">
            <div className="relative w-full max-w-md rounded-2xl bg-blush border border-mauve/50 p-5 rotate-1 shadow-sm">
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-espresso/75 mb-4 px-1">
                <span>Upcoming nearby</span>
                <span>Curated picks</span>
              </div>

              <div className="space-y-3">
                {PREVIEW_EVENTS.map((item) => {
                  const d = new Date(item.date);
                  const day = String(d.getUTCDate()).padStart(2, "0");
                  const month = d
                    .toLocaleString("en-US", {
                      month: "short",
                      timeZone: "UTC",
                    })
                    .toUpperCase();

                  return (
                    <div
                      key={item.id}
                      className="rounded-xl bg-white border border-espresso/10 px-4 py-3 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-10 h-10 rounded-lg bg-cream flex flex-col items-center justify-center shrink-0">
                          <span className="text-xs font-bold text-espresso leading-none">
                            {day}
                          </span>
                          <span className="text-[9px] font-semibold text-espresso/70 mt-0.5">
                            {month}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-espresso truncate">
                            {item.title}
                          </p>
                          <p className="text-xs text-espresso/65 truncate">
                            {item.venue}
                          </p>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-md bg-cream text-xs font-semibold text-espresso shrink-0">
                        ₹{item.price.toLocaleString("en-IN")}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Upcoming Band */}
      <section className="bg-white py-12 border-b border-espresso/10">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex items-end justify-between mb-6">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-terracotta mb-1">
                Handpicked for you
              </p>
              <h2 className="text-2xl font-bold text-espresso">
                Featured upcoming events
              </h2>
            </div>
            <Link
              to="/events"
              className="text-xs font-semibold text-espresso/80 hover:text-espresso inline-flex items-center gap-1"
            >
              <span>View All Events</span>
              <span>→</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {featuredEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Band */}
      <section className="bg-cream py-10">
        <div className="max-w-6xl mx-auto px-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-terracotta mb-1">
            Simple by design
          </p>
          <h2 className="text-xl font-bold text-espresso mb-6">
            How it works
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:divide-x md:divide-mauve/40">
            {STEPS.map((step, index) => (
              <div
                key={step.num}
                className={`flex items-start gap-3.5 ${
                  index > 0 ? "md:pl-6" : ""
                }`}
              >
                <span className="w-7 h-7 rounded-full bg-blush border border-mauve/50 text-[11px] font-bold text-espresso flex items-center justify-center shrink-0">
                  {step.num}
                </span>
                <div>
                  <h3 className="text-sm font-bold text-espresso">{step.title}</h3>
                  <p className="text-xs text-espresso/70 mt-0.5">{step.copy}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}