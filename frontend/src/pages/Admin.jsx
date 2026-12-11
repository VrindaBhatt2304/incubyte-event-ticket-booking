
import { useEffect, useRef, useState } from 'react';
import { Plus, Trash2, Pencil, Armchair } from 'lucide-react';
import api, { errorText } from '../services/api';

const empty = {
  code: '',
  name: '',
  venue: '',
  category: 'concert',
  date: '',
  price: 0,
  seatsAvailable: 0,
  description: '',
  imageUrl: '',
};

export default function Admin() {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);

  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Ref prevents repeated submissions before React re-renders.
  const submittingRef = useRef(false);

  async function load() {
    setLoading(true);

    try {
      const response = await api.get('/events');
      setEvents(response.data.events);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function updateForm(key, value) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  async function submit(e) {
    e.preventDefault();

    if (submittingRef.current) return;

    submittingRef.current = true;
    setSubmitting(true);
    setError('');
    setNotice('');

    try {
      const eventDate = new Date(form.date);

      if (
        !form.date ||
        Number.isNaN(eventDate.getTime())
      ) {
        setError('Please enter a valid event date');
        return;
      }

      const price = Number(form.price);
      const seatsAvailable = Number(form.seatsAvailable);

      if (!Number.isFinite(price) || price < 0) {
        setError('Ticket price must be a non-negative number');
        return;
      }

      if (
        !Number.isInteger(seatsAvailable) ||
        seatsAvailable < 0
      ) {
        setError(
          'Available seats must be a non-negative whole number'
        );
        return;
      }

      const payload = {
        ...form,
        date: eventDate.toISOString(),
        price,
        seatsAvailable,
      };

      const wasEditing = Boolean(editing);

      if (wasEditing) {
        await api.put(`/events/${editing}`, payload);
      } else {
        await api.post('/events', payload);
      }

      setForm({ ...empty });
      setEditing(null);

      setNotice(
        wasEditing ? 'Event updated' : 'Event created'
      );

      await load();
    } catch (e) {
      setError(errorText(e));
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  async function remove(id) {
    const confirmed = window.confirm(
      'Delete this event? Existing bookings will retain their records but the event details will be unavailable.'
    );

    if (!confirmed) return;

    setError('');
    setNotice('');

    try {
      await api.delete(`/events/${id}`);
      await load();
      setNotice('Event deleted');
    } catch (e) {
      setError(errorText(e));
    }
  }

  async function addSeats(id) {
    const value = window.prompt(
      'How many seats would you like to add?'
    );

    if (value === null) return;

    const seats = Number(value);

    if (
      !Number.isInteger(seats) ||
      seats < 1
    ) {
      setError('Enter a positive whole number');
      return;
    }

    setError('');
    setNotice('');

    try {
      await api.post(`/events/${id}/add-seats`, {
        seats,
      });

      await load();
      setNotice('Seats added successfully');
    } catch (e) {
      setError(errorText(e));
    }
  }

  function edit(event) {
    setEditing(event._id);

    setForm({
      code: event.code,
      name: event.name,
      venue: event.venue,
      category: event.category,
      date: new Date(event.date)
        .toISOString()
        .slice(0, 16),
      price: event.price,
      seatsAvailable: event.seatsAvailable,
      description: event.description || '',
      imageUrl: event.imageUrl || '',
    });

    setError('');
    setNotice('');

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  }

  function cancelEdit() {
    setEditing(null);
    setForm({ ...empty });
    setError('');
    setNotice('');
  }

  const fields = [
    ['code', 'Event code'],
    ['name', 'Event name'],
    ['venue', 'Venue'],
    ['date', 'Date & time'],
    ['price', 'Ticket price (₹)'],
    ['seatsAvailable', 'Available seats'],
    ['imageUrl', 'Image URL (optional)'],
  ];

  return (
    <main className="mx-auto max-w-6xl px-5 py-14 md:px-10">
      <p className="text-sm font-extrabold uppercase tracking-widest text-indigo-600">
        Event operations
      </p>

      <h1 className="mt-2 text-4xl font-black">
        Admin Dashboard
      </h1>

      <p className="mt-2 text-slate-500">
        Create and manage your event inventory.
      </p>

      {error && (
        <p
          role="alert"
          className="mt-6 rounded-xl bg-red-50 p-4 text-red-700"
        >
          {error}
        </p>
      )}

      {notice && (
        <p
          role="status"
          className="mt-6 rounded-xl bg-emerald-50 p-4 text-emerald-700"
        >
          {notice}
        </p>
      )}

      {/* CREATE / EDIT EVENT FORM */}
      <form
        onSubmit={submit}
        className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <h2 className="mb-5 text-xl font-bold">
          {editing ? 'Edit event' : 'Create an event'}
        </h2>

        <div className="grid gap-4 md:grid-cols-2">
          {fields.map(([key, label]) => {
            const isOptional = key === 'imageUrl';
            const isNumber =
              key === 'price' ||
              key === 'seatsAvailable';

            const type =
              key === 'date'
                ? 'datetime-local'
                : isNumber
                  ? 'number'
                  : key === 'imageUrl'
                    ? 'url'
                    : 'text';

            return (
              <label
                key={key}
                className="text-sm font-semibold"
              >
                {label}

                <input
                  required={!isOptional}
                  type={type}
                  min={isNumber ? 0 : undefined}
                  step={
                    key === 'price'
                      ? 'any'
                      : key === 'seatsAvailable'
                        ? '1'
                        : undefined
                  }
                  value={form[key]}
                  onChange={(e) =>
                    updateForm(key, e.target.value)
                  }
                  disabled={submitting}
                  className="mt-2 w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-indigo-500 disabled:opacity-60"
                />
              </label>
            );
          })}

          <label className="text-sm font-semibold">
            Category

            <select
              value={form.category}
              onChange={(e) =>
                updateForm('category', e.target.value)
              }
              disabled={submitting}
              className="mt-2 w-full rounded-xl border border-slate-200 p-3 disabled:opacity-60"
            >
              {[
                'concert',
                'conference',
                'sports',
                'theatre',
                'other',
              ].map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>

          <label className="text-sm font-semibold md:col-span-2">
            Description

            <textarea
              value={form.description}
              onChange={(e) =>
                updateForm('description', e.target.value)
              }
              disabled={submitting}
              className="mt-2 w-full rounded-xl border border-slate-200 p-3 disabled:opacity-60"
              rows={3}
            />
          </label>
        </div>

        <div className="mt-5 flex gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={18} />

            {submitting
              ? 'Saving...'
              : editing
                ? 'Save changes'
                : 'Create event'}
          </button>

          {editing && (
            <button
              type="button"
              onClick={cancelEdit}
              disabled={submitting}
              className="rounded-xl border px-5 py-3 font-bold disabled:opacity-50"
            >
              Cancel edit
            </button>
          )}
        </div>
      </form>

      {/* EVENT INVENTORY */}
      <h2 className="mb-4 mt-12 text-2xl font-black">
        Upcoming events ({events.length})
      </h2>

      {loading ? (
        <p
          role="status"
          className="rounded-xl bg-white p-8 text-center text-slate-500"
        >
          Loading events...
        </p>
      ) : (
        <div className="space-y-3">
          {events.map((event) => (
            <div
              key={event._id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5"
            >
              <div>
                <p className="text-xs font-bold text-indigo-600">
                  {event.code}
                </p>

                <h3 className="text-lg font-bold">
                  {event.name}
                </h3>

                <p className="text-sm text-slate-500">
                  {event.venue}
                  {' · '}
                  {new Date(event.date).toLocaleDateString()}
                  {' · '}
                  ₹{event.price}
                  {' · '}
                  {event.seatsAvailable} seats
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  aria-label={`Add seats to ${event.name}`}
                  onClick={() => addSeats(event._id)}
                  className="rounded-lg border p-2.5 hover:bg-slate-50"
                >
                  <Armchair size={18} />
                </button>

                <button
                  type="button"
                  aria-label={`Edit ${event.name}`}
                  onClick={() => edit(event)}
                  disabled={submitting}
                  className="rounded-lg border p-2.5 hover:bg-slate-50 disabled:opacity-50"
                >
                  <Pencil size={18} />
                </button>

                <button
                  type="button"
                  aria-label={`Delete ${event.name}`}
                  onClick={() => remove(event._id)}
                  className="rounded-lg border border-red-100 p-2.5 text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}

          {events.length === 0 && (
            <p className="rounded-xl bg-white p-8 text-center text-slate-500">
              No upcoming events yet. Create one above.
            </p>
          )}
        </div>
      )}
    </main>
  );
}
