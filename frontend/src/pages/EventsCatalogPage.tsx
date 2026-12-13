import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { fetchEvents } from "../api/events";
import { EventCard } from "../components/EventCard";
import { EventItem } from "../types/api";

type FilterCategory = "ALL" | "MUSIC" | "COMEDY" | "WORKSHOPS" | "FREE";

const FILTERS: { key: FilterCategory; label: string }[] = [
  { key: "ALL", label: "All events" },
  { key: "MUSIC", label: "Music" },
  { key: "COMEDY", label: "Comedy" },
  { key: "WORKSHOPS", label: "Workshops" },
  { key: "FREE", label: "Free" },
];

function matchesCategory(event: EventItem, category: FilterCategory): boolean {
  if (category === "ALL") return true;
  if (category === "FREE") return event.price === 0;

  const haystack = `${event.title} ${event.description ?? ""}`.toLowerCase();
  if (category === "MUSIC") {
    return (
      haystack.includes("music") ||
      haystack.includes("sufi") ||
      haystack.includes("indie") ||
      haystack.includes("concert")
    );
  }
  if (category === "COMEDY") {
    return haystack.includes("comedy") || haystack.includes("punchline");
  }
  if (category === "WORKSHOPS") {
    return haystack.includes("workshop") || haystack.includes("lab");
  }
  return true;
}

export function EventsCatalogPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterCategory>("ALL");

  const loadEvents = async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await fetchEvents();
      setEvents(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load events");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadEvents();
  }, []);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((event) => {
      if (!matchesCategory(event, activeFilter)) return false;
      if (!q) return true;
      return (
        event.title.toLowerCase().includes(q) ||
        event.venue.toLowerCase().includes(q) ||
        (event.description ?? "").toLowerCase().includes(q)
      );
    });
  }, [events, searchQuery, activeFilter]);

  return (
    <main className="max-w-6xl mx-auto px-6 py-10">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-terracotta mb-1.5">
            Curated for your city
          </p>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-espresso">
            Discover live events
          </h1>
          <p className="text-sm text-espresso/75 mt-1">
            Thoughtful experiences, memorable nights and something new to do.
          </p>
        </div>

        <div className="text-left sm:text-right shrink-0">
          <p className="text-2xl font-bold text-espresso leading-none">
            {loading ? "—" : events.length}
          </p>
          <p className="text-[11px] text-espresso/65 mt-1">events available</p>
        </div>
      </div>

      {/* Search & Filter Row */}
      <div className="flex flex-col md:flex-row md:items-center gap-3 mb-8">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-espresso/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by event or venue"
            aria-label="Search by event or venue"
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-white border border-espresso/15 text-sm text-espresso placeholder:text-espresso/45 focus:outline-none focus:border-terracotta"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {FILTERS.map((filter) => {
            const selected = activeFilter === filter.key;
            return (
              <button
                key={filter.key}
                type="button"
                onClick={() => setActiveFilter(filter.key)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  selected
                    ? "bg-espresso text-cream"
                    : "bg-white border border-espresso/15 text-espresso/80 hover:bg-blush/30"
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Section Subheader */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-terracotta">
            Happening soon
          </p>
          <h2 className="text-lg font-bold text-espresso">Upcoming events</h2>
        </div>

        {!loading && !error && (
          <span className="text-xs text-espresso/70">
            Showing {filteredEvents.length} of {events.length} ↗
          </span>
        )}
      </div>

      {/* States: Loading / Error / Empty / Grid */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-64 rounded-2xl bg-white/70 border border-espresso/10 animate-pulse p-5"
            />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="rounded-2xl bg-white border border-espresso/15 p-6 text-center">
          <p className="text-sm font-semibold text-espresso mb-1">
            Unable to load events
          </p>
          <p className="text-xs text-espresso/70 mb-4">{error}</p>
          <button
            type="button"
            onClick={() => void loadEvents()}
            className="px-4 py-2 rounded-lg bg-terracotta text-cream text-xs font-medium cursor-pointer"
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !error && filteredEvents.length === 0 && (
        <div className="rounded-2xl bg-white border border-espresso/12 p-8 text-center">
          <p className="text-base font-bold text-espresso mb-1">
            No matching events found
          </p>
          <p className="text-xs text-espresso/70 mb-4">
            Try clearing your search or switching back to All events.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setActiveFilter("ALL");
            }}
            className="px-4 py-2 rounded-lg bg-terracotta text-cream text-xs font-medium cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      )}

      {!loading && !error && filteredEvents.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredEvents.map((event) => (
            <EventCard key={event.id} event={event} showDescription />
          ))}
        </div>
      )}
    </main>
  );
}