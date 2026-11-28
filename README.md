# Saskia Fine Dining — Online Booking System

A standalone table-reservation website for **Saskia Fine Dining Restaurant** (Polokwane, South Africa).

- **Guest booking page**: hero, booking form, instant confirmation with a booking reference
- **Staff dashboard** (`/admin`): reservations, today's bookings, blocked dates and capacity
- **Stack**: React 18 + Vite, Tailwind CSS, Supabase (Postgres database + email auth)

> All branding is placeholder: an original SVG "S" monogram, Unsplash photography, and
> "Your address here" / "Your number here" contact details. Replace these in
> `src/config/restaurant.js` before going live.

Demo videos: [`demo/saskia-demo.mp4`](demo/saskia-demo.mp4) (1280×720) and
[`demo/saskia-demo-mobile.mp4`](demo/saskia-demo-mobile.mp4) (phone view).

---

## Quick start (demo mode, no database)

```bash
npm install
npm run dev            # http://localhost:5173
```

If no Supabase keys are configured, the app runs in **demo mode**. Data is stored in your
browser's localStorage and seeded with sample bookings, so you can try every feature
right away. A banner on the dashboard shows when demo mode is on.

- Booking page: `http://localhost:5173/`
- Staff dashboard: `http://localhost:5173/admin`. Sign in with `staff@saskia.demo` / `demo1234`.

---

## Connecting Supabase

1. **Create a project** at <https://supabase.com> (the free tier is fine). Choose a region
   close to South Africa, for example `eu-west` or `af-south-1` if available.

2. **Create the tables and security rules.** Open **SQL Editor → New query**, paste the
   whole of [`supabase/schema.sql`](supabase/schema.sql) and click **Run**.

3. **(Optional) Load the sample data.** Run [`supabase/seed.sql`](supabase/seed.sql) the
   same way. It adds 12 realistic bookings around today's date, plus one blocked day and one
   blocked time slot. Re-running it replaces only the demo rows (references starting `SAS-D`).

4. **Create staff logins.**
   - Go to **Authentication → Users → Add user → Create new user**, enter the staff email and
     a password, and tick *Auto confirm user*.
   - Go to **Authentication → Providers → Email** (or **Sign In / Providers**) and turn
     **off** "Allow new users to sign up". Anyone with a login is treated as staff, so
     public sign-up must stay disabled.

5. **Add your keys.** In **Project Settings → API**, copy the *Project URL* and the
   *anon public* key:

   ```bash
   cp .env.example .env
   # then edit .env
   VITE_SUPABASE_URL=https://xxxxxxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
   ```

   Restart `npm run dev`. The demo-mode banner disappears and all data now lives in Supabase.

   The anon key is safe to ship in the browser because Row Level Security protects the data.
   **Never** put the `service_role` key in the frontend.

### Database overview

| Table           | Purpose                                                                       |
| --------------- | ----------------------------------------------------------------------------- |
| `bookings`      | One row per reservation: reference, date, time slot, guests, contact details, occasion, requests, status (`pending` / `confirmed` / `cancelled` / `completed`) |
| `blocked_dates` | Whole days (`time_slot` NULL) or single time slots that cannot be booked      |
| `settings`      | Single row: `max_guests_per_slot` and `booking_window_days` (default 40 / 90)  |

### Security model (Row Level Security)

| Who                           | bookings                     | blocked_dates | settings     |
| ----------------------------- | ---------------------------- | ------------- | ------------ |
| Public (`anon`)               | **insert only**              | none          | none         |
| Logged-in staff (`authenticated`) | select, update, delete   | full access   | read, update |

- Guests never read the bookings table. The booking page calls `get_availability(from, to)`,
  a `SECURITY DEFINER` function that returns only blocked dates and **total guests per slot**,
  never names or contact details.
- The `bookings_validate` trigger re-checks every new booking on the server: opening hours,
  booking window, blocked dates and slot capacity. It forces guest bookings to `pending`, and
  takes an advisory lock so two guests cannot over-fill the same slot at the same time.
  The rules cannot be bypassed by calling the API directly.
- To limit staff access further (for example to an email allow-list), edit the single
  `public.is_staff()` function in `schema.sql`.

---

## Features

### Guest booking page (`/`)
- Full-screen hero with the gold monogram, "Welcome to 5 Star Dining", "Reserve your table in seconds" and a **Book a Table** button
- Party size 1–20, a month calendar and time slots grouped by service
- Time slots every 30 minutes: Breakfast 06:00–10:00 on weekdays and 06:00–11:00 on weekends; À la carte 12:00–22:00
- Blocked days, blocked slots, full slots (for the chosen party size) and past times are hidden
- Full name, phone, email, optional occasion (Birthday, Anniversary, Business Dinner, Proposal, Other) and special requests
- "No payment needed online. Payment is made at the restaurant."
- Confirmation screen with the booking reference (e.g. `SAS-7K2QAX`) and every booking detail

### Staff dashboard (`/admin`)
- Supabase email/password login
- **Today**: today's bookings by service, with total guests, number of bookings and guests per service
- **Reservations**: filter by date and status, search by name, reference, phone or email, sort by date or "recently booked"; newly made bookings are highlighted
- **Actions**: Confirm, Complete, Cancel, and Edit (date, time, guests, contact details, occasion, requests, status)
- **Blocked dates & capacity**: block a whole day or a single time slot (with an internal reason), unblock, and set the maximum guests per time slot
- Auto-refreshes every 30 seconds, plus a manual refresh button

### Changing opening hours
Opening hours are defined in two places that must match:
`SERVICES` in `src/config/restaurant.js` (the UI) and `public.is_valid_slot()` in
`supabase/schema.sql` (the server check).

---

## Project structure

```
src/
  config/restaurant.js     branding placeholders, images, occasions, opening hours
  lib/api.js               single data API: Supabase backend or demo backend
  lib/demoStore.js         localStorage demo backend (mirrors the SQL rules)
  lib/availability.js      turns availability data into available dates and slots
  lib/slots.js, dates.js   time-slot and date helpers
  components/              Logo, Header, Footer, Calendar, BookingForm, Confirmation, …
  pages/GuestPage.jsx      public booking page
  pages/AdminPage.jsx      auth gate for the dashboard
  admin/                   dashboard views (Today, Reservations, Availability, Edit modal)
supabase/
  schema.sql               tables, trigger, availability function, RLS policies
  seed.sql                 sample bookings and blocks
scripts/
  record-demo.mjs          Playwright walkthrough recorder
  make-video.mjs           FFmpeg captions, title cards and final MP4s
demo/                      the finished demo videos
```

---

## Deploying

```bash
npm run build      # outputs dist/
```

Host `dist/` on any static host (Netlify, Vercel, Cloudflare Pages, …). Set
`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as build environment variables. The site is
a single-page app, so add a rewrite of all paths to `/index.html`; otherwise `/admin` returns
404 on refresh:

- Netlify: a `public/_redirects` file containing `/*  /index.html  200`
- Vercel: `vercel.json` with `{ "rewrites": [{ "source": "/(.*)", "destination": "/" }] }`

---

## Re-recording the demo video

Requires Playwright with Chromium (`npm i -D playwright && npx playwright install chromium`)
and FFmpeg.

```bash
npm run build
npx vite preview --port 4173 &       # serve the built site (demo mode)
npm run demo:record                  # Playwright → demo/raw/{desktop,mobile}/walkthrough.webm
npm run demo:video                   # FFmpeg → demo/saskia-demo.mp4 + demo/saskia-demo-mobile.mp4
```

The recorder walks through the site: homepage scroll, booking 4 guests with "Birthday" and a
special request, the confirmation and reference, the staff login, the new booking appearing
and being confirmed, blocking a date, and today's view. It logs when each step starts and
ends, and `make-video.mjs` uses those times to add the FFmpeg `drawtext` captions and the
intro and outro title cards. Caption fonts (Cormorant Garamond and Jost, SIL OFL) are in
`scripts/fonts/`.

---

Booking system by Mindflow Technical Solutions.
