import { useMemo, useState } from 'react';
import { parseISODate, toISODate, todayISO } from '../lib/dates';

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

/**
 * Month calendar. Dates for which isAvailable(iso) is false are shown disabled
 * (blocked, fully booked, past or outside the booking window).
 */
export default function Calendar({ value, onChange, isAvailable, maxDate }) {
  const today = todayISO();
  const [cursor, setCursor] = useState(() => {
    const d = parseISODate(value || today);
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  const days = useMemo(() => {
    const first = new Date(cursor);
    const offset = (first.getDay() + 6) % 7; // Monday first
    const count = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
    return [
      ...Array(offset).fill(null),
      ...Array.from({ length: count }, (_, i) => toISODate(new Date(cursor.getFullYear(), cursor.getMonth(), i + 1))),
    ];
  }, [cursor]);

  const monthLabel = cursor.toLocaleDateString('en-ZA', { month: 'long', year: 'numeric' });
  const atStart = toISODate(cursor) <= today.slice(0, 8) + '01';
  const atEnd = maxDate && toISODate(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1)) > maxDate;
  const shift = (n) => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + n, 1));

  return (
    <div className="select-none" data-testid="calendar">
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => shift(-1)}
          disabled={atStart}
          className="grid h-10 w-10 place-items-center text-gold transition hover:bg-gold/10 disabled:opacity-20"
          aria-label="Previous month"
        >
          ‹
        </button>
        <p className="font-serif text-xl capitalize tracking-wide" aria-live="polite">
          {monthLabel}
        </p>
        <button
          type="button"
          onClick={() => shift(1)}
          disabled={atEnd}
          className="grid h-10 w-10 place-items-center text-gold transition hover:bg-gold/10 disabled:opacity-20"
          aria-label="Next month"
        >
          ›
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((d) => (
          <div key={d} className="pb-2 text-[0.62rem] uppercase tracking-[0.2em] text-ivory-dim">
            {d}
          </div>
        ))}
        {days.map((iso, i) => {
          if (!iso) return <div key={`blank-${i}`} />;
          const available = isAvailable(iso);
          const selected = iso === value;
          const isToday = iso === today;
          return (
            <button
              key={iso}
              type="button"
              disabled={!available}
              onClick={() => onChange(iso)}
              data-date={iso}
              aria-pressed={selected}
              aria-label={parseISODate(iso).toLocaleDateString('en-ZA', { weekday: 'long', day: 'numeric', month: 'long' })}
              className={`relative aspect-square text-sm transition sm:text-base ${
                selected
                  ? 'bg-gold font-medium text-night'
                  : available
                    ? 'text-ivory hover:bg-gold/15'
                    : 'cursor-not-allowed text-ivory-dim/35 line-through decoration-ivory-dim/30'
              }`}
            >
              {Number(iso.slice(8))}
              {isToday && !selected && (
                <span className="absolute bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-gold" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
