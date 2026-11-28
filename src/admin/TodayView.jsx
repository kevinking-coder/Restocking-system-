import { SERVICES } from '../config/restaurant';
import { formatLongDate, todayISO } from '../lib/dates';
import { serviceForSlot } from '../lib/slots';
import BookingCard from './BookingCard';
import { Empty, Stat } from './ui';

export default function TodayView({ bookings, ...actions }) {
  const today = todayISO();
  const list = bookings
    .filter((b) => b.booking_date === today)
    .sort((a, b) => a.time_slot.localeCompare(b.time_slot));
  const active = list.filter((b) => b.status !== 'cancelled');
  const guestsFor = (rows) => rows.reduce((n, b) => n + b.guests, 0);

  return (
    <div className="space-y-8" data-testid="today-view">
      <div>
        <p className="eyebrow">Today</p>
        <h2 className="mt-1 text-3xl sm:text-4xl">{formatLongDate(today)}</h2>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Total guests" value={guestsFor(active)} accent testId="today-total-guests" />
        <Stat label="Bookings" value={active.length} />
        {SERVICES.map((s) => (
          <Stat
            key={s.id}
            label={`${s.label} guests`}
            value={guestsFor(active.filter((b) => serviceForSlot(b.time_slot).id === s.id))}
          />
        ))}
      </div>

      {list.length === 0 ? (
        <Empty>No bookings for today yet.</Empty>
      ) : (
        SERVICES.map((s) => {
          const rows = list.filter((b) => serviceForSlot(b.time_slot).id === s.id);
          if (!rows.length) return null;
          return (
            <section key={s.id}>
              <h3 className="mb-3 flex items-baseline gap-3 text-2xl italic text-gold-light">
                {s.label}
                <span className="font-sans text-xs not-italic uppercase tracking-[0.2em] text-ivory-dim">
                  {guestsFor(rows.filter((b) => b.status !== 'cancelled'))} guests
                </span>
              </h3>
              <div className="space-y-3">
                {rows.map((b) => (
                  <BookingCard key={b.id} booking={b} showDate={false} {...actions} />
                ))}
              </div>
            </section>
          );
        })
      )}
    </div>
  );
}
