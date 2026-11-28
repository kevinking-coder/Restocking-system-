/** Date helpers. All booking dates are plain 'YYYY-MM-DD' strings in local time. */

const pad = (n) => String(n).padStart(2, '0');

export const toISODate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const parseISODate = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const todayISO = () => toISODate(new Date());

export const addDays = (iso, n) => {
  const d = parseISODate(iso);
  d.setDate(d.getDate() + n);
  return toISODate(d);
};

export const isWeekend = (iso) => {
  const day = parseISODate(iso).getDay();
  return day === 0 || day === 6;
};

export const minutesOf = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

export const hhmmOf = (minutes) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;

export const nowMinutes = () => {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
};

export const formatLongDate = (iso) =>
  parseISODate(iso).toLocaleDateString('en-ZA', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

export const formatShortDate = (iso) =>
  parseISODate(iso).toLocaleDateString('en-ZA', { weekday: 'short', day: 'numeric', month: 'short' });

export const formatTime = (hhmm) => hhmm; // 24-hour clock is standard in South Africa
