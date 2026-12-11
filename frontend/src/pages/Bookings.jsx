
import { useEffect, useState } from 'react';
import { Ticket, CalendarDays, MapPin } from 'lucide-react';
import api, { errorText } from '../services/api';

export default function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);

    try {
      const response = await api.get('/bookings/me');
      setBookings(response.data.bookings);
      setError('');
    } catch (e) {
      setError(errorText(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function cancel(id) {
    if (busy) return;

    const confirmed = window.confirm(
      'Cancel this booking and release your tickets?'
    );

    if (!confirmed) return;

    setBusy(id);
    setError('');

    try {
      await api.post(`/bookings/${id}/cancel`);
      await load();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy('');
    }
  }

  return (
    <main className="mx-auto min-h-[65vh] max-w-5xl px-5 py-14 md:px-10">
      <p className="text-sm font-extrabold uppercase tracking-widest text-indigo-600">
        Your experiences
      </p>

      <h1 className="mt-2 text-4xl font-black">
        My Bookings
      </h1>

      <p className="mt-2 text-slate-500">
        Everything you have booked, all in one place.
      </p>

      {error && (
        <p
          role="alert"
          className="mt-6 rounded-xl bg-red-50 p-4 text-red-700"
        >
          {error}
        </p>
      )}

      {loading ? (
        <p
          role="status"
          className="py-16 text-center text-slate-500"
        >
          Loading bookings...
        </p>
      ) : bookings.length === 0 ? (
        <div className="mt-10 rounded-2xl bg-white p-12 text-center">
          <Ticket
            className="mx-auto text-indigo-500"
            size={40}
          />

          <h2 className="mt-4 text-xl font-bold">
            No bookings yet
          </h2>

          <p className="mt-2 text-slate-500">
            Your upcoming adventures will appear here.
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {bookings.map((booking) => {
            const canCancel =
              booking.status === 'confirmed' &&
              booking.event &&
              new Date(booking.event.date) > new Date();

            return (
              <article
                key={booking._id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
                      booking.status === 'confirmed'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {booking.status}
                  </span>

                  <h2 className="mt-3 text-xl font-bold">
                    {booking.event?.name ||
                      'Event no longer available'}
                  </h2>

                  <div className="mt-2 flex flex-wrap gap-4 text-sm text-slate-500">
                    <span className="flex items-center gap-1">
                      <CalendarDays size={15} />

                      {booking.event?.date
                        ? new Date(
                            booking.event.date
                          ).toLocaleString()
                        : '—'}
                    </span>

                    <span className="flex items-center gap-1">
                      <MapPin size={15} />

                      {booking.event?.venue || '—'}
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-slate-600">
                    {booking.tickets} ticket(s) · Total ₹
                    {booking.totalPrice.toLocaleString('en-IN')}
                  </p>
                </div>

                {canCancel && (
                  <button
                    type="button"
                    disabled={busy !== '' || loading}
                    onClick={() => cancel(booking._id)}
                    className="rounded-xl border border-red-200 px-5 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {busy === booking._id
                      ? 'Cancelling...'
                      : 'Cancel booking'}
                  </button>
                )}
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
