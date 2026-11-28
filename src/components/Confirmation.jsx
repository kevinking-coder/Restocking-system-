import Logo from './Logo';
import { RESTAURANT } from '../config/restaurant';
import { formatLongDate } from '../lib/dates';

function Row({ label, children }) {
  return (
    <div className="flex flex-col gap-1 border-b border-gold/10 py-3 sm:flex-row sm:justify-between sm:gap-6">
      <dt className="text-[0.68rem] uppercase tracking-[0.22em] text-ivory-dim">{label}</dt>
      <dd className="text-ivory sm:text-right">{children}</dd>
    </div>
  );
}

export default function Confirmation({ booking, onNew }) {
  return (
    <div className="animate-fade-up mx-auto max-w-2xl" data-testid="confirmation">
      <div className="frame bg-night-900/70 px-6 py-10 text-center sm:px-12">
        <Logo size={64} className="mx-auto" />
        <p className="eyebrow mt-6">Reservation received</p>
        <h3 className="mt-3 text-4xl sm:text-5xl">Thank you, {booking.full_name.split(' ')[0]}</h3>
        <p className="mx-auto mt-4 max-w-md text-ivory-muted">
          Your table request has been received. Our team will confirm it shortly. Please keep your booking reference.
        </p>

        <div className="mx-auto mt-8 inline-block border border-gold/50 px-8 py-4">
          <p className="text-[0.65rem] uppercase tracking-[0.3em] text-ivory-dim">Booking reference</p>
          <p className="mt-1 font-serif text-3xl tracking-[0.18em] text-gold sm:text-4xl" data-testid="booking-reference">
            {booking.reference}
          </p>
        </div>

        <dl className="mt-10 text-left">
          <Row label="Date">{formatLongDate(booking.booking_date)}</Row>
          <Row label="Time">{booking.time_slot}</Row>
          <Row label="Guests">{booking.guests}</Row>
          <Row label="Name">{booking.full_name}</Row>
          <Row label="Phone">{booking.phone}</Row>
          <Row label="Email">{booking.email}</Row>
          {booking.occasion && <Row label="Occasion">{booking.occasion}</Row>}
          {booking.special_requests && <Row label="Special requests">{booking.special_requests}</Row>}
          <Row label="Status">
            <span className="text-gold-light">Pending confirmation</span>
          </Row>
        </dl>

        <p className="mt-8 text-sm text-gold-light">No payment needed online. Payment is made at the restaurant.</p>
        <p className="mt-2 text-xs text-ivory-dim">
          Need to change your booking? Call us on {RESTAURANT.phone} and quote your reference.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button type="button" className="btn-ghost" onClick={() => window.print()}>
            Print
          </button>
          <button type="button" className="btn-gold" onClick={onNew}>
            Make another booking
          </button>
        </div>
      </div>
    </div>
  );
}
