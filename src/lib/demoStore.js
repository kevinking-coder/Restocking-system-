/**
 * Local DEMO MODE backend.
 * Used automatically when no Supabase keys are configured, so the site can be
 * tried (and recorded) without a database. Mirrors the rules enforced by the
 * SQL trigger in supabase/schema.sql. Data lives in this browser only.
 */
import { addDays, todayISO } from './dates';
import { allSlotsForDate, isSlotInPast } from './slots';
import { generateReference } from './reference';

const KEY = 'saskia-demo-db-v1';
const SESSION_KEY = 'saskia-demo-session';
export const DEMO_STAFF = { email: 'staff@saskia.demo', password: 'demo1234' };

const delay = (ms = 350) => new Promise((r) => setTimeout(r, ms));
const uuid = () => crypto.randomUUID();
const hoursAgo = (h) => new Date(Date.now() - h * 3600e3).toISOString();

function seed() {
  const t = todayISO();
  const b = (reference, dayOffset, time_slot, guests, full_name, phone, email, occasion, special_requests, status, createdHoursAgo) => ({
    id: uuid(),
    reference,
    booking_date: addDays(t, dayOffset),
    time_slot,
    guests,
    full_name,
    phone,
    email,
    occasion,
    special_requests,
    status,
    created_at: hoursAgo(createdHoursAgo),
    updated_at: hoursAgo(createdHoursAgo),
  });
  // Same sample data as supabase/seed.sql
  return {
    settings: { max_guests_per_slot: 40, booking_window_days: 90 },
    blocked_dates: [
      { id: uuid(), blocked_date: addDays(t, 10), time_slot: null, reason: 'Private event — restaurant closed', created_at: hoursAgo(48) },
      { id: uuid(), blocked_date: addDays(t, 4), time_slot: '19:00', reason: "Chef's table tasting", created_at: hoursAgo(30) },
    ],
    bookings: [
      b('SAS-D7K2QA', 0, '07:30', 2, 'Lerato Mokoena', '+27 71 555 0142', 'lerato.m@example.com', null, null, 'confirmed', 72),
      b('SAS-D4M8RT', 0, '12:30', 4, 'Johan van der Merwe', '+27 82 555 0199', 'johan.vdm@example.com', 'Business Dinner', 'Quiet table, please. Invoice to company.', 'confirmed', 144),
      b('SAS-D9P3LX', 0, '18:00', 6, 'Thandiwe Ndlovu', '+27 73 555 0110', 'thandi.n@example.com', 'Birthday', 'Birthday cake for my mother, she turns 60.', 'pending', 24),
      b('SAS-D2H6VB', 0, '19:30', 2, 'Pieter & Anna Botha', '+27 83 555 0177', 'botha.family@example.com', 'Anniversary', 'Window seat if possible.', 'confirmed', 288),
      b('SAS-D5N1CE', 0, '20:00', 3, 'Kagiso Maluleke', '+27 76 555 0164', 'kagiso.m@example.com', null, 'One guest is vegetarian.', 'pending', 5),
      b('SAS-D8W4ZK', 1, '19:00', 8, 'Nomsa Shabangu', '+27 72 555 0133', 'nomsa.s@example.com', 'Other', 'Team farewell dinner.', 'confirmed', 96),
      b('SAS-D3J7FG', 2, '20:30', 2, 'Ruan Pretorius', '+27 84 555 0188', 'ruan.p@example.com', 'Proposal', 'Please keep it a surprise — ring arrives with dessert.', 'confirmed', 216),
      b('SAS-D6Q9YU', 3, '09:00', 5, 'Fatima Patel', '+27 79 555 0121', 'fatima.p@example.com', null, 'High chair for a toddler.', 'pending', 48),
      b('SAS-D1T5MN', 5, '13:00', 12, 'Limpopo Legal Inc.', '+27 15 555 0100', 'events@example.com', 'Business Dinner', 'Set menu for 12, two guests gluten-free.', 'confirmed', 168),
      b('SAS-D0X2PW', 6, '18:30', 2, 'Sipho Mathebula', '+27 74 555 0156', 'sipho.m@example.com', 'Anniversary', null, 'cancelled', 192),
      b('SAS-DB4R7S', -1, '19:00', 4, 'Elena Rossi', '+27 61 555 0170', 'elena.r@example.com', 'Birthday', null, 'completed', 240),
      b('SAS-DC8U2E', -2, '12:00', 2, 'David Mahlangu', '+27 65 555 0148', 'david.m@example.com', null, null, 'completed', 144),
    ],
  };
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const db = JSON.parse(raw);
      if (db.seededOn === todayISO()) return db; // re-seed daily so "today" stays realistic
    }
  } catch {
    /* ignore */
  }
  const db = { ...seed(), seededOn: todayISO() };
  save(db);
  return db;
}

function save(db) {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
  } catch {
    /* storage unavailable: demo still works for this page view */
  }
}

const fail = (message) => {
  throw new Error(message);
};

export const demoBackend = {
  async getAvailability(from, to) {
    await delay(200);
    const db = load();
    const totals = new Map();
    db.bookings
      .filter((b) => b.status !== 'cancelled' && b.booking_date >= from && b.booking_date <= to)
      .forEach((b) => {
        const k = `${b.booking_date}|${b.time_slot}`;
        totals.set(k, (totals.get(k) || 0) + b.guests);
      });
    return {
      ...db.settings,
      blocked: db.blocked_dates
        .filter((b) => b.blocked_date >= from && b.blocked_date <= to)
        .map((b) => ({ date: b.blocked_date, time_slot: b.time_slot })),
      booked: [...totals].map(([k, guests]) => {
        const [date, time_slot] = k.split('|');
        return { date, time_slot, guests };
      }),
    };
  },

  async createBooking(input) {
    await delay(700);
    const db = load();
    const { booking_date: d, time_slot: t, guests } = input;
    if (d > addDays(todayISO(), db.settings.booking_window_days) || isSlotInPast(d, t))
      fail('That date or time is no longer available.');
    if (!allSlotsForDate(d).includes(t)) fail(`The restaurant does not take bookings at ${t} on that day.`);
    if (db.blocked_dates.some((b) => b.blocked_date === d && (!b.time_slot || b.time_slot === t)))
      fail('Sorry, this date or time is not available.');
    const taken = db.bookings
      .filter((b) => b.booking_date === d && b.time_slot === t && b.status !== 'cancelled')
      .reduce((n, b) => n + b.guests, 0);
    if (taken + guests > db.settings.max_guests_per_slot)
      fail(`Sorry, there is not enough space left at ${t} for ${guests} guests.`);

    const now = new Date().toISOString();
    let reference = generateReference();
    while (db.bookings.some((b) => b.reference === reference)) reference = generateReference();
    const booking = { id: uuid(), ...input, reference, status: 'pending', created_at: now, updated_at: now };
    db.bookings.push(booking);
    save(db);
    return booking;
  },

  // ---- staff -------------------------------------------------------------
  async getSession() {
    try {
      const email = sessionStorage.getItem(SESSION_KEY);
      return email ? { user: { email } } : null;
    } catch {
      return null;
    }
  },

  async signIn(email, password) {
    await delay(500);
    if (email.trim().toLowerCase() !== DEMO_STAFF.email || password !== DEMO_STAFF.password)
      fail('Invalid login credentials');
    try {
      sessionStorage.setItem(SESSION_KEY, DEMO_STAFF.email);
    } catch {
      /* ignore */
    }
    return { user: { email: DEMO_STAFF.email } };
  },

  async signOut() {
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      /* ignore */
    }
  },

  async listBookings() {
    await delay(250);
    return load().bookings;
  },

  async updateBooking(id, patch) {
    await delay(300);
    const db = load();
    const i = db.bookings.findIndex((b) => b.id === id);
    if (i < 0) fail('Booking not found');
    db.bookings[i] = { ...db.bookings[i], ...patch, updated_at: new Date().toISOString() };
    save(db);
    return db.bookings[i];
  },

  async listBlocked() {
    await delay(200);
    return load().blocked_dates;
  },

  async addBlocked({ blocked_date, time_slot, reason }) {
    await delay(300);
    const db = load();
    if (db.blocked_dates.some((b) => b.blocked_date === blocked_date && (b.time_slot || null) === (time_slot || null)))
      fail('That date / time is already blocked.');
    const row = { id: uuid(), blocked_date, time_slot: time_slot || null, reason: reason || null, created_at: new Date().toISOString() };
    db.blocked_dates.push(row);
    save(db);
    return row;
  },

  async removeBlocked(id) {
    await delay(250);
    const db = load();
    db.blocked_dates = db.blocked_dates.filter((b) => b.id !== id);
    save(db);
  },

  async getSettings() {
    await delay(150);
    return load().settings;
  },

  async updateSettings(patch) {
    await delay(300);
    const db = load();
    db.settings = { ...db.settings, ...patch };
    save(db);
    return db.settings;
  },
};
