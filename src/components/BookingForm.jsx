import { useCallback, useEffect, useMemo, useState } from 'react';
import Calendar from './Calendar';
import GuestStepper from './GuestStepper';
import TimeSlots from './TimeSlots';
import { OCCASIONS } from '../config/restaurant';
import { api } from '../lib/api';
import { buildAvailability } from '../lib/availability';
import { addDays, formatLongDate, todayISO } from '../lib/dates';

const EMPTY_DETAILS = { full_name: '', phone: '', email: '', occasion: '', special_requests: '' };

function validate(details) {
  const errors = {};
  if (details.full_name.trim().length < 2) errors.full_name = 'Please enter your full name.';
  if (!/^\+?[\d\s()-]{9,20}$/.test(details.phone.trim())) errors.phone = 'Please enter a valid phone number.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email.trim())) errors.email = 'Please enter a valid email address.';
  return errors;
}

function StepTitle({ n, children }) {
  return (
    <div className="mb-5 flex items-center gap-4">
      <span className="grid h-8 w-8 shrink-0 place-items-center border border-gold/50 font-serif text-gold">{n}</span>
      <h3 className="text-2xl">{children}</h3>
    </div>
  );
}

export default function BookingForm({ onBooked }) {
  const [availability, setAvailability] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [guests, setGuests] = useState(2);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [details, setDetails] = useState(EMPTY_DETAILS);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const loadAvailability = useCallback(async () => {
    try {
      setLoadError('');
      const today = todayISO();
      const raw = await api.getAvailability(today, addDays(today, 370));
      setAvailability(buildAvailability(raw));
    } catch (e) {
      setLoadError('We could not load availability. Please refresh the page or call the restaurant.');
      console.error(e);
    }
  }, []);

  useEffect(() => {
    loadAvailability();
  }, [loadAvailability]);

  const services = useMemo(
    () => (availability && date ? availability.servicesFor(date, guests) : []),
    [availability, date, guests],
  );

  // Clear a selection that is no longer valid (e.g. party size increased).
  useEffect(() => {
    if (!availability) return;
    if (date && !availability.isDateAvailable(date, guests)) {
      setDate('');
      setTime('');
    } else if (time && !services.some((s) => s.slots.some((slot) => slot.time === time))) {
      setTime('');
    }
  }, [availability, date, guests, time, services]);

  const setField = (key) => (e) => {
    setDetails((d) => ({ ...d, [key]: e.target.value }));
    if (errors[key]) setErrors((err) => ({ ...err, [key]: undefined }));
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError('');
    if (!date || !time) {
      setSubmitError('Please choose a date and time for your table.');
      return;
    }
    const v = validate(details);
    setErrors(v);
    if (Object.keys(v).length) return;

    setSubmitting(true);
    try {
      const booking = await api.createBooking({
        booking_date: date,
        time_slot: time,
        guests,
        full_name: details.full_name.trim(),
        phone: details.phone.trim(),
        email: details.email.trim().toLowerCase(),
        occasion: details.occasion || null,
        special_requests: details.special_requests.trim() || null,
      });
      onBooked(booking);
    } catch (err) {
      setSubmitError(err.message || 'Something went wrong. Please try again.');
      loadAvailability();
    } finally {
      setSubmitting(false);
    }
  }

  if (loadError) {
    return <p className="border border-red-400/40 bg-red-900/20 p-6 text-center text-red-200">{loadError}</p>;
  }

  if (!availability) {
    return (
      <div className="flex items-center justify-center gap-3 py-24 text-ivory-muted" role="status">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-gold/30 border-t-gold" />
        Loading availability…
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-12" data-testid="booking-form">
      {/* 1 — party & date */}
      <div className="grid gap-10 lg:grid-cols-2">
        <section>
          <StepTitle n="1">Party &amp; date</StepTitle>
          <label className="field-label">Number of guests</label>
          <GuestStepper value={guests} onChange={setGuests} />
          <p className="mt-2 text-xs text-ivory-dim">For parties larger than 20, please call the restaurant.</p>

          <div className="mt-8">
            <label className="field-label">Choose a date</label>
            <div className="border border-gold/20 bg-night-900/50 p-4 sm:p-5">
              <Calendar
                value={date}
                onChange={(d) => {
                  setDate(d);
                  setTime('');
                }}
                isAvailable={(iso) => availability.isDateAvailable(iso, guests)}
                maxDate={availability.lastDate}
              />
            </div>
          </div>
        </section>

        {/* 2 — time */}
        <section id="time-step">
          <StepTitle n="2">Time</StepTitle>
          {date ? (
            <>
              <p className="mb-5 text-sm text-ivory-muted">
                Available times on <span className="text-ivory">{formatLongDate(date)}</span>
              </p>
              <TimeSlots services={services} value={time} onChange={setTime} />
            </>
          ) : (
            <p className="border border-dashed border-gold/25 p-8 text-center text-sm text-ivory-muted">
              Select a date to see available times.
            </p>
          )}
        </section>
      </div>

      {/* 3 — details */}
      <section>
        <StepTitle n="3">Your details</StepTitle>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="full_name" className="field-label">
              Full name
            </label>
            <input
              id="full_name"
              className="field"
              autoComplete="name"
              value={details.full_name}
              onChange={setField('full_name')}
              aria-invalid={!!errors.full_name}
            />
            {errors.full_name && <p className="mt-1.5 text-xs text-red-300">{errors.full_name}</p>}
          </div>
          <div>
            <label htmlFor="phone" className="field-label">
              Phone number
            </label>
            <input
              id="phone"
              type="tel"
              inputMode="tel"
              className="field"
              autoComplete="tel"
              placeholder="+27 …"
              value={details.phone}
              onChange={setField('phone')}
              aria-invalid={!!errors.phone}
            />
            {errors.phone && <p className="mt-1.5 text-xs text-red-300">{errors.phone}</p>}
          </div>
          <div>
            <label htmlFor="email" className="field-label">
              Email
            </label>
            <input
              id="email"
              type="email"
              inputMode="email"
              className="field"
              autoComplete="email"
              value={details.email}
              onChange={setField('email')}
              aria-invalid={!!errors.email}
            />
            {errors.email && <p className="mt-1.5 text-xs text-red-300">{errors.email}</p>}
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="occasion" className="field-label">
              Occasion <span className="normal-case tracking-normal text-ivory-dim">(optional)</span>
            </label>
            <select id="occasion" className="field" value={details.occasion} onChange={setField('occasion')}>
              <option value="">No special occasion</option>
              {OCCASIONS.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="special_requests" className="field-label">
              Special requests <span className="normal-case tracking-normal text-ivory-dim">(optional)</span>
            </label>
            <textarea
              id="special_requests"
              rows={4}
              maxLength={1000}
              className="field resize-y"
              placeholder="Allergies, seating preferences, a surprise we can help with…"
              value={details.special_requests}
              onChange={setField('special_requests')}
            />
          </div>
        </div>
      </section>

      {/* summary + submit */}
      <div className="frame bg-night-900/60 p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="eyebrow mb-2">Your reservation</p>
            <p className="font-serif text-xl sm:text-2xl">
              {guests} {guests === 1 ? 'guest' : 'guests'}
              {date ? ` · ${formatLongDate(date)}` : ''}
              {time ? ` · ${time}` : ''}
            </p>
          </div>
          <button type="submit" className="btn-gold w-full sm:w-auto" disabled={submitting} data-testid="submit-booking">
            {submitting ? 'Reserving…' : 'Confirm reservation'}
          </button>
        </div>
        <p className="mt-6 flex items-start gap-3 border-t border-gold/15 pt-5 text-sm text-gold-light">
          <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 8v5M12 16h.01" strokeLinecap="round" />
          </svg>
          No payment needed online. Payment is made at the restaurant.
        </p>
        {submitError && (
          <p className="mt-4 border border-red-400/40 bg-red-900/20 p-3 text-sm text-red-200" role="alert">
            {submitError}
          </p>
        )}
      </div>
    </form>
  );
}
