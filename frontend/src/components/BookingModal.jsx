import { useState } from "react";
import { X, Minus, Plus } from "lucide-react";
import api, { errorText } from "../services/api";
export default function BookingModal({ event, onClose, onSuccess }) {
  const [tickets, setTickets] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const started = new Date(event.date) <= new Date();
  const invalidTickets =
    !Number.isInteger(tickets) || tickets < 1 || tickets > event.seatsAvailable;
  const cannotBook = started || invalidTickets;
  async function submit() {
    if (busy || cannotBook) return;
    setBusy(true);
    setError("");
    try {
      await api.post(`/events/${event._id}/book`, { tickets });
      onSuccess();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/60 p-4"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Book tickets"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl"
      >
        <div className="flex justify-between">
          <h2 className="text-2xl font-black">Book your tickets</h2>
          <button aria-label="Close" onClick={onClose}>
            <X />
          </button>
        </div>
        <p className="mt-2 text-slate-500">
          {event.name} · {event.venue}
        </p>
        <div className="mt-7 flex items-center justify-between rounded-2xl bg-slate-50 p-5">
          <div>
            <p className="font-semibold">General admission</p>
            <p className="text-sm text-slate-500">
              ₹{event.price.toLocaleString("en-IN")} / ticket
            </p>
          </div>
          <div className="flex items-center gap-4">
            <button
              aria-label="Remove ticket"
              disabled={tickets <= 1}
              onClick={() => setTickets((t) => t - 1)}
              className="rounded-lg border p-2 disabled:opacity-30"
            >
              <Minus size={16} />
            </button>
            <span className="font-bold">{tickets}</span>
            <button
              aria-label="Add ticket"
              disabled={tickets >= event.seatsAvailable}
              onClick={() => setTickets((t) => t + 1)}
              className="rounded-lg border p-2 disabled:opacity-30"
            >
              <Plus size={16} />
            </button>
          </div>
        </div>
        <div className="mt-6 flex justify-between text-lg">
          <span>Total</span>
          <strong>₹{(event.price * tickets).toLocaleString("en-IN")}</strong>
        </div>
        {error && (
          <p
            role="alert"
            className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}
        <button
          disabled={busy || cannotBook}
          onClick={submit}
          className="mt-6 w-full rounded-xl bg-indigo-600 py-3.5 font-bold text-white disabled:opacity-60"
        >
          {busy ? "Processing..." : "Confirm booking"}
        </button>
      </section>
    </div>
  );
}
