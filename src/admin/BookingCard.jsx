import { formatShortDate } from '../lib/dates';
import { BookingActions, isNew, NewBadge, StatusBadge } from './ui';

/** One reservation, used in both the Today and Reservations views. */
export default function BookingCard({ booking: b, showDate = true, onStatus, onEdit, busy }) {
  return (
    <article
      className={`card flex flex-col gap-4 p-5 transition lg:flex-row lg:items-center ${
        isNew(b) ? 'border-gold/50 bg-gold/[0.06]' : ''
      } ${b.status === 'cancelled' ? 'opacity-60' : ''}`}
      data-reference={b.reference}
    >
      <div className="flex shrink-0 items-center gap-4 lg:w-44 lg:flex-col lg:items-start lg:gap-0">
        <p className="font-serif text-3xl tabular-nums text-gold-light">{b.time_slot}</p>
        {showDate && <p className="text-xs uppercase tracking-[0.15em] text-ivory-muted">{formatShortDate(b.booking_date)}</p>}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-lg text-ivory">
          {b.full_name}
          {isNew(b) && <NewBadge />}
        </p>
        <p className="mt-0.5 text-sm text-ivory-muted">
          <span className="text-ivory">{b.guests}</span> {b.guests === 1 ? 'guest' : 'guests'}
          {b.occasion && <> · <span className="text-gold-light">{b.occasion}</span></>}
          {' · '}
          <span className="font-mono text-xs tracking-wider">{b.reference}</span>
        </p>
        <p className="mt-1 break-all text-xs text-ivory-dim">
          {b.phone} · {b.email}
        </p>
        {b.special_requests && <p className="mt-2 border-l-2 border-gold/40 pl-3 text-sm italic text-ivory-muted">“{b.special_requests}”</p>}
      </div>

      <div className="flex flex-col gap-3 lg:items-end">
        <StatusBadge status={b.status} />
        <BookingActions booking={b} onStatus={onStatus} onEdit={onEdit} busy={busy} />
      </div>
    </article>
  );
}
