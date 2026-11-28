import { useMemo, useState } from 'react';
import { STATUSES } from '../config/restaurant';
import { todayISO } from '../lib/dates';
import BookingCard from './BookingCard';
import { Empty, statusLabel } from './ui';

const SORTS = {
  upcoming: { label: 'By date & time', fn: (a, b) => (a.booking_date + a.time_slot).localeCompare(b.booking_date + b.time_slot) },
  recent: { label: 'Recently booked', fn: (a, b) => b.created_at.localeCompare(a.created_at) },
};

export default function ReservationsView({ bookings, ...actions }) {
  const [date, setDate] = useState('');
  const [status, setStatus] = useState('');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('upcoming');
  const [showPast, setShowPast] = useState(false);

  const counts = useMemo(
    () => Object.fromEntries(STATUSES.map((s) => [s, bookings.filter((b) => b.status === s).length])),
    [bookings],
  );

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const today = todayISO();
    return bookings
      .filter((b) => (date ? b.booking_date === date : showPast || b.booking_date >= today))
      .filter((b) => !status || b.status === status)
      .filter(
        (b) =>
          !q ||
          [b.full_name, b.reference, b.email, b.phone].some((v) => v?.toLowerCase().includes(q)),
      )
      .sort(SORTS[sort].fn);
  }, [bookings, date, status, query, sort, showPast]);

  return (
    <div className="space-y-6" data-testid="reservations-view">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">All reservations</p>
          <h2 className="mt-1 text-3xl sm:text-4xl">Reservations</h2>
        </div>
        <div className="flex flex-wrap gap-2 text-[0.65rem] uppercase tracking-[0.15em]">
          {STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => setStatus(status === s ? '' : s)}
              className={`border px-3 py-1.5 transition ${
                status === s ? 'border-gold bg-gold text-night' : 'border-gold/25 text-ivory-muted hover:border-gold/60'
              }`}
            >
              {statusLabel(s)} · {counts[s]}
            </button>
          ))}
        </div>
      </div>

      <div className="card grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label className="field-label" htmlFor="f-date">Date</label>
          <input id="f-date" type="date" className="field py-2.5" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div>
          <label className="field-label" htmlFor="f-status">Status</label>
          <select id="f-status" className="field py-2.5" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{statusLabel(s)}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="f-sort">Sort</label>
          <select id="f-sort" className="field py-2.5" value={sort} onChange={(e) => setSort(e.target.value)}>
            {Object.entries(SORTS).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor="f-q">Search</label>
          <input
            id="f-q"
            className="field py-2.5"
            placeholder="Name, reference, phone or email"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap items-center gap-4 text-sm text-ivory-muted sm:col-span-2 lg:col-span-5">
          {!date && (
            <label className="flex cursor-pointer items-center gap-2">
              <input type="checkbox" className="accent-[#C9A55C]" checked={showPast} onChange={(e) => setShowPast(e.target.checked)} />
              Include past bookings
            </label>
          )}
          {(date || status || query) && (
            <button
              className="text-gold underline-offset-4 hover:underline"
              onClick={() => {
                setDate('');
                setStatus('');
                setQuery('');
              }}
            >
              Clear filters
            </button>
          )}
          <span className="ml-auto text-xs">{rows.length} shown</span>
        </div>
      </div>

      {rows.length ? (
        <div className="space-y-3">
          {rows.map((b) => (
            <BookingCard key={b.id} booking={b} {...actions} />
          ))}
        </div>
      ) : (
        <Empty>No reservations match these filters.</Empty>
      )}
    </div>
  );
}
