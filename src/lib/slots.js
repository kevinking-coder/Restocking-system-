import { SERVICES, SLOT_MINUTES } from '../config/restaurant';
import { hhmmOf, isWeekend, minutesOf, nowMinutes, todayISO } from './dates';

/** All bookable slots for a date, grouped by service. */
export function servicesForDate(iso) {
  const weekend = isWeekend(iso);
  return SERVICES.map((service) => {
    const slots = [];
    for (let m = minutesOf(service.start); m <= minutesOf(service.end(weekend)); m += SLOT_MINUTES) {
      slots.push(hhmmOf(m));
    }
    return { ...service, slots };
  });
}

export const allSlotsForDate = (iso) => servicesForDate(iso).flatMap((s) => s.slots);

export const serviceForSlot = (hhmm) =>
  minutesOf(hhmm) < minutesOf('12:00') ? SERVICES[0] : SERVICES[1];

export const isSlotInPast = (iso, hhmm) => iso < todayISO() || (iso === todayISO() && minutesOf(hhmm) <= nowMinutes());
