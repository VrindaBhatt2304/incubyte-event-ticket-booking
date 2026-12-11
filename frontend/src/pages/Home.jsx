import { useEffect, useState } from "react";
import {
  Search,
  ArrowRight,
  Sparkles,
  Ticket,
  CalendarDays,
  Users,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import EventCard from "../components/EventCard";
import BookingModal from "../components/BookingModal";
import api, { errorText } from "../services/api";
import { useAuth } from "../context/AuthContext";

const categories = [
  "all",
  "concert",
  "conference",
  "sports",
  "theatre",
  "other",
];

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");

  async function load() {
    if (!user) {
      setEvents([]);
      return;
    }
    setLoading(true);

    try {
      const r = await api.get("/events");
      setEvents(r.data.events);
      setError("");
    } catch (e) {
      setError(errorText(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [user]);

  const filtered = events.filter((event) => {
    const matchesMinPrice =
      minPrice === "" || Number(event.price) >= Number(minPrice);

    const matchesMaxPrice =
      maxPrice === "" || Number(event.price) <= Number(maxPrice);

    const matchesCategory = category === "all" || event.category === category;

    const matchesSearch = `${event.name} ${event.venue}`
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFromDate =
      !fromDate || new Date(event.date) >= new Date(`${fromDate}T00:00:00`);

    const matchesToDate =
      !toDate ||
      new Date(event.date) <
        new Date(`${toDate}T00:00:00`).setDate(
          new Date(`${toDate}T00:00:00`).getDate() + 1,
        );

    return (
      matchesCategory &&
      matchesSearch &&
      matchesFromDate &&
      matchesToDate &&
      matchesMinPrice &&
      matchesMaxPrice
    );
  });

  function clearFilters() {
    setSearch("");
    setCategory("all");
    setFromDate("");
    setToDate("");
    setMinPrice("");
    setMaxPrice("");
  }
  return (
    <>
      <section className="relative overflow-hidden bg-[#11152d] text-white">
        <div className="pointer-events-none absolute right-[-140px] top-[-240px] h-[600px] w-[600px] rounded-full bg-indigo-600/25 blur-3xl" />
        <div className="pointer-events-none absolute bottom-[-240px] left-[-100px] h-[400px] w-[500px] rounded-full bg-purple-600/20 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-5 py-20 md:grid-cols-[1.2fr_.8fr] md:px-10 md:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-4 py-2 text-xs font-bold text-indigo-200">
              <Sparkles size={14} /> YOUR NEXT GREAT EXPERIENCE AWAITS
            </span>
            <h1 className="mt-7 max-w-2xl text-5xl font-black leading-[1.12] tracking-tight md:text-6xl">
              Life is better <br />
              with <span className="text-[#a7a1ff]">great events.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-300">
              Discover unforgettable concerts, inspiring conferences, and
              thrilling experiences. Your next story starts here.
            </p>
            <a
              href="#explore"
              className="mt-8 inline-flex items-center gap-3 rounded-xl bg-indigo-500 px-6 py-3.5 font-bold text-white hover:bg-indigo-400"
            >
              Explore events <ArrowRight size={18} />
            </a>
            <div className="mt-12 flex flex-wrap gap-8 text-sm text-slate-300">
              <span className="flex items-center gap-2">
                <Ticket size={18} className="text-indigo-300" /> Easy booking
              </span>
              <span className="flex items-center gap-2">
                <CalendarDays size={18} className="text-indigo-300" /> Amazing
                events
              </span>
              <span className="flex items-center gap-2">
                <Users size={18} className="text-indigo-300" /> Memorable
                moments
              </span>
            </div>
          </div>
          <div className="relative hidden items-center justify-center md:flex">
            <div className="relative h-80 w-80 rotate-6 rounded-[42px] bg-gradient-to-br from-indigo-400 via-purple-500 to-pink-500 p-6 shadow-[0_30px_90px_rgba(103,78,255,.4)]">
              <div className="flex h-full -rotate-6 flex-col justify-between rounded-[28px] border border-white/40 bg-white/15 p-7 backdrop-blur">
                <span className="text-xs font-black tracking-[.3em]">
                  ADMIT ONE
                </span>
                <div>
                  <span className="text-6xl">✦</span>
                  <p className="mt-4 text-3xl font-black leading-tight">
                    GOOD TIMES
                    <br />
                    AHEAD
                  </p>
                </div>
                <div className="flex justify-between border-t border-white/40 pt-4 text-xs font-bold">
                  <span>THE EXPERIENCE PASS</span>
                  <span>2026</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="explore" className="mx-auto max-w-7xl px-5 pt-16 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="mb-2 text-sm font-extrabold uppercase tracking-widest text-indigo-600">
              Find your moment
            </p>
            <h2 className="text-3xl font-black md:text-4xl">
              Explore upcoming events
            </h2>
            <p className="mt-2 text-slate-500">
              Something amazing is happening near you.
            </p>
          </div>
          <div className="relative w-full max-w-sm">
            <Search
              className="absolute left-4 top-3.5 text-slate-400"
              size={19}
            />
            <input
              aria-label="Search events"
              placeholder="Search events or venues..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 outline-none focus:border-indigo-400"
            />
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`rounded-full px-5 py-2.5 text-sm font-bold capitalize ${
                category === c
                  ? "bg-indigo-600 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-indigo-50"
              }`}
            >
              {c === "all" ? "All events" : c}
            </button>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <label
            htmlFor="from-date"
            className="text-sm font-semibold text-slate-700"
          >
            From date
          </label>

          <input
            id="from-date"
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-indigo-400"
          />

          <label
            htmlFor="to-date"
            className="text-sm font-semibold text-slate-700"
          >
            To date
          </label>

          <input
            id="to-date"
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-indigo-400"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="min-price"
            className="text-sm font-semibold text-slate-700"
          >
            Minimum price
          </label>

          <input
            id="min-price"
            type="number"
            min="0"
            step="0.01"
            placeholder="₹ Min"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="w-36 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-indigo-400"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="max-price"
            className="text-sm font-semibold text-slate-700"
          >
            Maximum price
          </label>

          <input
            id="max-price"
            type="number"
            min="0"
            step="0.01"
            placeholder="₹ Max"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="w-36 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-indigo-400"
          />
        </div>
        <button
          type="button"
          onClick={clearFilters}
          className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-100"
        >
          Clear filters
        </button>
        {notice && (
          <p
            role="status"
            className="mt-6 rounded-xl bg-emerald-50 p-4 text-emerald-700"
          >
            {notice}
          </p>
        )}
        {error && (
          <p
            role="alert"
            className="mt-6 rounded-xl bg-red-50 p-4 text-red-700"
          >
            {error}
          </p>
        )}
        {!user ? (
          <div className="mt-10 rounded-2xl border border-indigo-100 bg-white p-12 text-center">
            <h3 className="text-2xl font-black">
              Your next experience starts here
            </h3>
            <p className="mt-2 text-slate-500">
              Log in to discover and book upcoming events.
            </p>
            <button
              onClick={() => navigate("/login")}
              className="mt-5 rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white"
            >
              Log in to explore
            </button>
          </div>
        ) : loading ? (
          <p className="py-16 text-center text-slate-500">Loading events...</p>
        ) : filtered.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <Ticket size={32} className="mx-auto text-indigo-400" />
            <h3 className="mt-3 text-xl font-bold">No events found</h3>
            <p className="mt-2 text-slate-500">
              Try another search or check back soon.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((e) => (
              <EventCard key={e._id} event={e} onBook={setSelected} />
            ))}
          </div>
        )}
      </section>
      {selected && (
        <BookingModal
          event={selected}
          onClose={() => setSelected(null)}
          onSuccess={() => {
            setSelected(null);
            setNotice("Booking confirmed! View it in My Bookings.");
            load();
          }}
        />
      )}
    </>
  );
}
