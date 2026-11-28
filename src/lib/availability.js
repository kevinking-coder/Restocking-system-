import { addDays, todayISO } from './dates';
import { isSlotInPast, servicesForDate } from './slots';

/**
 * Turns the raw availability payload ({ max_guests_per_slot, blocked, booked })
 * into helpers the booking form can use.
 */
export function buildAvailability(raw) {
  const max = raw.max_guests_per_slot;
  const windowDays = raw.booking_window_days;
  const blockedDays = new Set();
  const blockedSlots = new Set();
  const booked = new Map();

  raw.blocked.forEach((b) => {
    if (b.time_slot) blockedSlots.add(`${b.date}|${b.time_slot}`);
    else blockedDays.add(b.date);
  });
  raw.booked.forEach((b) => booked.set(`${b.date}|${b.time_slot}`, Number(b.guests)));

  const lastDate = addDays(todayISO(), windowDays);

  /** Services for a date, each slot annotated with remaining seats. Unavailable slots are removed. */
  function servicesFor(iso, guests) {
    if (iso < todayISO() || iso > lastDate || blockedDays.has(iso)) return [];
    return servicesForDate(iso)
      .map((service) => ({
        ...service,
        slots: service.slots
          .map((time) => ({
            time,
            remaining: max - (booked.get(`${iso}|${time}`) || 0),
          }))
          .filter(
            (s) =>
              !blockedSlots.has(`${iso}|${s.time}`) &&
              !isSlotInPast(iso, s.time) &&
              s.remaining >= guests,
          ),
      }))
      .filter((service) => service.slots.length > 0);
  }

  const isDateAvailable = (iso, guests) => servicesFor(iso, guests).length > 0;

  return { max, windowDays, lastDate, servicesFor, isDateAvailable, isDayBlocked: (iso) => blockedDays.has(iso) };
}
