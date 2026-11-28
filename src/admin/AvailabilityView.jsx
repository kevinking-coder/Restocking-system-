import { useEffect, useState } from 'react';
import { formatLongDate, todayISO } from '../lib/dates';
import { servicesForDate } from '../lib/slots';
import { Empty } from './ui';

export default function AvailabilityView({ blocked, settings, onAddBlock, onRemoveBlock, onSaveSettings }) {
  const [date, setDate] = useState('');
  const [slot, setSlot] = useState('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [maxGuests, setMaxGuests] = useState(settings?.max_guests_per_slot ?? 40);

  useEffect(() => {
    if (settings) setMaxGuests(settings.max_guests_per_slot);
  }, [settings]);

  const today = todayISO();
  const upcoming = blocked
    .filter((b) => b.blocked_date >= today)
    .sort((a, b) => (a.blocked_date + (a.time_slot || '')).localeCompare(b.blocked_date + (b.time_slot || '')));

  async function addBlock(e) {
    e.preventDefault();
    if (!date) return;
    setBusy(true);
    const ok = await onAddBlock({ blocked_date: date, time_slot: slot || null, reason: reason.trim() || null });
    setBusy(false);
    if (ok) {
      setSlot('');
      setReason('');
    }
  }

  return (
    <div className="space-y-10" data-testid="availability-view">
      <div>
        <p className="eyebrow">Availability</p>
        <h2 className="mt-1 text-3xl sm:text-4xl">Blocked dates &amp; capacity</h2>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Block form */}
        <form onSubmit={addBlock} className="card space-y-4 p-5 lg:col-span-3" data-testid="block-form">
          <h3 className="text-2xl">Block a date or time</h3>
          <p className="text-sm text-ivory-muted">Blocked dates and times are hidden from the booking page immediately.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="b-date">Date</label>
              <input
                id="b-date"
                type="date"
                min={today}
                className="field"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setSlot('');
                }}
                required
              />
            </div>
            <div>
              <label className="field-label" htmlFor="b-slot">What to block</label>
              <select id="b-slot" className="field" value={slot} onChange={(e) => setSlot(e.target.value)} disabled={!date}>
                <option value="">Whole day</option>
                {date &&
                  servicesForDate(date).map((s) => (
                    <optgroup key={s.id} label={s.label}>
                      {s.slots.map((t) => (
                        <option key={t} value={t}>{t} only</option>
                      ))}
                    </optgroup>
                  ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="field-label" htmlFor="b-reason">Reason (internal)</label>
              <input
                id="b-reason"
                className="field"
                placeholder="e.g. Private function, public holiday"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                maxLength={200}
              />
            </div>
          </div>
          <button className="btn-gold" disabled={!date || busy}>
            {busy ? 'Blocking…' : slot ? `Block ${slot}` : 'Block whole day'}
          </button>
        </form>

        {/* Capacity */}
        <form
          className="card space-y-4 p-5 lg:col-span-2"
          onSubmit={(e) => {
            e.preventDefault();
            onSaveSettings({ max_guests_per_slot: Number(maxGuests) });
          }}
          data-testid="capacity-form"
        >
          <h3 className="text-2xl">Capacity</h3>
          <p className="text-sm text-ivory-muted">
            Maximum number of guests that can be booked into any single 30-minute time slot.
          </p>
          <div>
            <label className="field-label" htmlFor="max-guests">Max guests per time slot</label>
            <input
              id="max-guests"
              type="number"
              min={1}
              max={500}
              className="field font-serif text-2xl"
              value={maxGuests}
              onChange={(e) => setMaxGuests(e.target.value)}
              required
            />
          </div>
          <button className="btn-ghost" disabled={Number(maxGuests) === settings?.max_guests_per_slot}>
            Save capacity
          </button>
        </form>
      </div>

      <section>
        <h3 className="mb-4 text-2xl">Upcoming blocks</h3>
        {upcoming.length ? (
          <ul className="space-y-3" data-testid="blocked-list">
            {upcoming.map((b) => (
              <li key={b.id} className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                <div className="flex-1">
                  <p className="text-ivory">
                    {formatLongDate(b.blocked_date)}
                    <span
                      className={`ml-3 inline-block border px-2 py-0.5 align-middle text-[0.6rem] uppercase tracking-[0.16em] ${
                        b.time_slot ? 'border-gold/40 text-gold' : 'border-rose-400/40 text-rose-200'
                      }`}
                    >
                      {b.time_slot ? `${b.time_slot} only` : 'Whole day'}
                    </span>
                  </p>
                  {b.reason && <p className="mt-1 text-sm text-ivory-muted">{b.reason.replace(/^\[demo\]\s*/, '')}</p>}
                </div>
                <button className="btn-sm btn border border-gold/30 text-ivory-muted hover:border-gold hover:text-gold" onClick={() => onRemoveBlock(b)}>
                  Unblock
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>No dates or times are blocked.</Empty>
        )}
      </section>
    </div>
  );
}
