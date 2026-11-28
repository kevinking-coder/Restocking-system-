/**
 * Restaurant configuration — placeholder branding only.
 * Replace the placeholder contact details and images before going live.
 */
export const RESTAURANT = {
  name: 'Saskia',
  fullName: 'Saskia Fine Dining Restaurant',
  city: 'Polokwane, South Africa',
  address: 'Your address here',
  phone: 'Your number here',
  email: 'Your email here',
  credit: 'Booking system by Mindflow Technical Solutions',
};

/** Unsplash placeholder photography (dark, upscale dining mood). */
const unsplash = (id, w = 1600) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;

export const IMAGES = {
  hero: unsplash('1414235077428-338989a2e8c0', 2000),
  gallery: [
    { src: unsplash('1517248135467-4c7edcad34c4', 900), title: 'The Dining Room', note: 'Candlelight & quiet conversation' },
    { src: unsplash('1529692236671-f1f6cf9683ba', 900), title: 'From the Grill', note: 'Aged cuts, finished over open flame' },
    { src: unsplash('1470337458703-46ad1756a187', 900), title: 'The Bar', note: 'Rare spirits & classic cocktails' },
  ],
  booking: unsplash('1504674900247-0877df9cc836', 1200),
};

export const OCCASIONS = ['Birthday', 'Anniversary', 'Business Dinner', 'Proposal', 'Other'];

export const STATUSES = ['pending', 'confirmed', 'cancelled', 'completed'];

export const MIN_GUESTS = 1;
export const MAX_GUESTS = 20;

/**
 * Opening hours, in 30-minute slots (start and end times are both bookable).
 * Keep in sync with public.is_valid_slot() in supabase/schema.sql.
 */
export const SERVICES = [
  {
    id: 'breakfast',
    label: 'Breakfast',
    start: '06:00',
    end: (isWeekend) => (isWeekend ? '11:00' : '10:00'),
    hoursLabel: 'Weekdays 06:00 – 10:00 · Weekends 06:00 – 11:00',
  },
  {
    id: 'alacarte',
    label: 'À la carte',
    start: '12:00',
    end: () => '22:00',
    hoursLabel: 'Daily 12:00 – 22:00',
  },
];

export const SLOT_MINUTES = 30;
