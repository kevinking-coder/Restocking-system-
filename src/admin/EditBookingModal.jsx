import { useEffect, useState } from 'react';
import { MAX_GUESTS, MIN_GUESTS, OCCASIONS, STATUSES } from '../config/restaurant';
import { allSlotsForDate } from '../lib/slots';
import { statusLabel } from './ui';

const FIELDS = ['booking_date', 'time_slot', 'guests', 'full_name', 'phone', 'email', 'occasion', 'special_requests', 'status'];

export default function EditBookingModal({ booking, onClose, onSave }) {
  const [form, setForm] = useState(() => Object.fromEntries(FIELDS.map((k) => [k, booking[k] ?? ''])));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const slots = form.booking_date ? allSlotsForDate(form.booking_date) : [];
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    if (!slots.includes(form.time_slot)) return setError('Please choose a valid time for that date.');
    if (form.full_name.trim().length < 2) return setError('Name is required.');
    setSaving(true);
    setError('');
    try {
      await onSave(booking, {
        ...form,
        guests: Number(form.guests),
        full_name: form.full_name.trim(),
        occasion: form.occasion || null,
        special_requests: form.special_requests?.trim() || null,
      });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose}>
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92svh] w-full max-w-2xl overflow-y-auto border border-gold/30 bg-night-800 p-6 shadow-frame sm:p-8"
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-title"
        data-testid="edit-modal"
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">Edit booking</p>
            <h2 id="edit-title" className="mt-1 text-3xl">
              {booking.reference}
            </h2>
          </div>
          <button type="button" onClick={onClose} className="text-2xl leading-none text-ivory-dim hover:text-gold" aria-label="Close">
            ×
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="field-label" htmlFor="e-date">Date</label>
            <input id="e-date" type="date" className="field" value={form.booking_date} onChange={set('booking_date')} required />
          </div>
          <div>
            <label className="field-label" htmlFor="e-time">Time</label>
            <select id="e-time" className="field" value={form.time_slot} onChange={set('time_slot')}>
              {!slots.includes(form.time_slot) && <option value="">Choose…</option>}
              {slots.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="e-guests">Guests</label>
            <input id="e-guests" type="number" min={MIN_GUESTS} max={MAX_GUESTS} className="field" value={form.guests} onChange={set('guests')} required />
          </div>
          <div className="sm:col-span-3">
            <label className="field-label" htmlFor="e-name">Full name</label>
            <input id="e-name" className="field" value={form.full_name} onChange={set('full_name')} required />
          </div>
          <div className="sm:col-span-1">
            <label className="field-label" htmlFor="e-phone">Phone</label>
            <input id="e-phone" className="field" value={form.phone} onChange={set('phone')} required />
          </div>
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="e-email">Email</label>
            <input id="e-email" type="email" className="field" value={form.email} onChange={set('email')} required />
          </div>
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="e-occasion">Occasion</label>
            <select id="e-occasion" className="field" value={form.occasion || ''} onChange={set('occasion')}>
              <option value="">None</option>
              {OCCASIONS.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="e-status">Status</label>
            <select id="e-status" className="field" value={form.status} onChange={set('status')}>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{statusLabel(s)}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-3">
            <label className="field-label" htmlFor="e-req">Special requests</label>
            <textarea id="e-req" rows={3} className="field" value={form.special_requests || ''} onChange={set('special_requests')} />
          </div>
        </div>

        {error && <p className="mt-4 border border-rose-400/40 bg-rose-900/20 p-3 text-sm text-rose-200">{error}</p>}

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" className="btn-ghost" onClick={onClose}>Close</button>
          <button type="submit" className="btn-gold" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button>
        </div>
      </form>
    </div>
  );
}
