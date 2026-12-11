import { CalendarDays, MapPin, Ticket, ArrowUpRight } from "lucide-react";
const palettes = {
  concert: "from-fuchsia-600 via-purple-700 to-indigo-900",
  conference: "from-sky-600 via-blue-700 to-indigo-900",
  sports: "from-orange-500 via-red-600 to-rose-900",
  theatre: "from-rose-600 via-pink-700 to-purple-900",
  other: "from-emerald-600 via-teal-700 to-cyan-900",
};
export default function EventCard({ event, onBook }) {
  const started = new Date(event.date) <= new Date();
  const soldOut = event.seatsAvailable === 0;
  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
      <div
        className={`relative flex h-44 items-end overflow-hidden bg-gradient-to-br ${palettes[event.category] || palettes.other} p-5 text-white`}
      >
        {event.imageUrl && (
          <img
            src={event.imageUrl}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-70"
          />
        )}
        <div className="absolute -right-10 -top-14 h-52 w-52 rounded-full border-[32px] border-white/10" />
        <div className="absolute -left-10 top-10 h-32 w-32 rounded-full border-[20px] border-white/10" />
        <span className="relative rounded-full bg-white/20 px-3 py-1 text-xs font-bold capitalize backdrop-blur">
          {event.category}
        </span>
      </div>
      <div className="p-5">
        <h3 className="mb-3 line-clamp-1 text-xl font-bold">{event.name}</h3>
        <div className="space-y-2 text-sm text-slate-500">
          <p className="flex items-center gap-2">
            <CalendarDays size={16} className="text-indigo-500" />
            {new Date(event.date).toLocaleString(undefined, {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </p>
          <p className="flex items-center gap-2">
            <MapPin size={16} className="text-indigo-500" />
            {event.venue}
          </p>
        </div>
        <div className="mt-5 flex items-end justify-between border-t border-slate-100 pt-4">
          <div>
            <p className="text-xs text-slate-400">Starting from</p>
            <p className="text-xl font-black">
              ₹{event.price.toLocaleString("en-IN")}
            </p>
            <p className="text-xs text-slate-400">
              {event.seatsAvailable} seats left
            </p>
          </div>
          <button
            disabled={started || soldOut}
            onClick={() => onBook(event)}
            className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {soldOut ? "Sold out" : started ? "Started" : "Book now"}
            <ArrowUpRight size={16} />
          </button>
        </div>
      </div>
    </article>
  );
}
