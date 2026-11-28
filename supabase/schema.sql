-- =============================================================================
--  Saskia Fine Dining Restaurant — Booking system schema
--  Run this whole file once in Supabase → SQL Editor → "New query" → Run.
--  It is safe to re-run: objects are dropped/recreated where needed.
--
--  Tables:   settings, blocked_dates, bookings
--  Security: Row Level Security on every table.
--            • The public (anon role) may ONLY insert bookings.
--            • Logged-in staff (authenticated role) may read/update/delete.
--            • The public sees availability only through get_availability(),
--              which returns aggregated counts — never guest names or contacts.
-- =============================================================================

create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
--  Helpers
-- -----------------------------------------------------------------------------

-- Restaurant-local "today" (Supabase servers run in UTC).
create or replace function public.restaurant_today()
returns date
language sql
stable
as $$
  select (now() at time zone 'Africa/Johannesburg')::date;
$$;

-- Who counts as staff. By default: any logged-in user. Keep public sign-ups
-- disabled in Supabase (Authentication → Providers → Email → "Allow new users
-- to sign up" OFF) and create staff accounts yourself. To restrict further,
-- change this one function (e.g. check an e-mail allow-list).
create or replace function public.is_staff()
returns boolean
language sql
stable
as $$
  select coalesce(auth.role() = 'authenticated', false);
$$;

-- Opening hours, in 30-minute slots:
--   Breakfast  06:00–10:00 on weekdays, 06:00–11:00 on weekends
--   A la carte 12:00–22:00 every day
-- Keep in sync with src/config/restaurant.js.
create or replace function public.is_valid_slot(p_date date, p_slot text)
returns boolean
language plpgsql
immutable
as $$
declare
  t time;
  weekend boolean := extract(isodow from p_date) in (6, 7);
begin
  if p_slot is null or p_slot !~ '^([01][0-9]|2[0-3]):[03]0$' then
    return false;
  end if;
  t := p_slot::time;
  return (t between time '06:00' and (case when weekend then time '11:00' else time '10:00' end))
      or (t between time '12:00' and time '22:00');
end;
$$;

-- -----------------------------------------------------------------------------
--  Tables
-- -----------------------------------------------------------------------------

create table if not exists public.settings (
  id                   smallint primary key default 1 check (id = 1),  -- single row
  max_guests_per_slot  integer  not null default 40 check (max_guests_per_slot between 1 and 500),
  booking_window_days  integer  not null default 90 check (booking_window_days between 1 and 365),
  updated_at           timestamptz not null default now()
);

insert into public.settings (id) values (1) on conflict (id) do nothing;

create table if not exists public.blocked_dates (
  id            uuid primary key default gen_random_uuid(),
  blocked_date  date not null,
  time_slot     text check (time_slot ~ '^([01][0-9]|2[0-3]):[03]0$'),  -- NULL = whole day
  reason        text check (char_length(reason) <= 200),
  created_at    timestamptz not null default now()
);

create unique index if not exists blocked_dates_unique
  on public.blocked_dates (blocked_date, coalesce(time_slot, 'ALL'));

create table if not exists public.bookings (
  id                uuid primary key default gen_random_uuid(),
  reference         text not null unique check (reference ~ '^SAS-[A-Z0-9]{6}$'),
  booking_date      date not null,
  time_slot         text not null check (time_slot ~ '^([01][0-9]|2[0-3]):[03]0$'),
  guests            integer not null check (guests between 1 and 20),
  full_name         text not null check (char_length(full_name) between 2 and 120),
  phone             text not null check (char_length(phone) between 6 and 30),
  email             text not null check (email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  occasion          text check (occasion in ('Birthday', 'Anniversary', 'Business Dinner', 'Proposal', 'Other')),
  special_requests  text check (char_length(special_requests) <= 1000),
  status            text not null default 'pending'
                    check (status in ('pending', 'confirmed', 'cancelled', 'completed')),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index if not exists bookings_date_slot_idx on public.bookings (booking_date, time_slot);
create index if not exists bookings_status_idx    on public.bookings (status);

-- -----------------------------------------------------------------------------
--  Triggers
-- -----------------------------------------------------------------------------

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists bookings_touch on public.bookings;
create trigger bookings_touch
  before update on public.bookings
  for each row execute function public.touch_updated_at();

drop trigger if exists settings_touch on public.settings;
create trigger settings_touch
  before update on public.settings
  for each row execute function public.touch_updated_at();

-- Validates every new booking on the server, so the rules cannot be bypassed
-- by calling the API directly: opening hours, booking window, blocked dates
-- and the per-slot guest limit. Runs as the table owner so it can count
-- existing bookings even though the public cannot read them.
create or replace function public.validate_new_booking()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  cfg     public.settings%rowtype;
  taken   integer;
begin
  select * into cfg from public.settings where id = 1;

  -- Guests can never choose their own status.
  if not public.is_staff() then
    new.status     := 'pending';
    new.created_at := now();

    if new.booking_date < public.restaurant_today()
       or new.booking_date > public.restaurant_today() + cfg.booking_window_days then
      raise exception 'Bookings can only be made up to % days in advance.', cfg.booking_window_days
        using errcode = 'P0001';
    end if;

    if new.booking_date = public.restaurant_today()
       and new.time_slot::time <= (now() at time zone 'Africa/Johannesburg')::time then
      raise exception 'That time has already passed. Please choose a later time.'
        using errcode = 'P0001';
    end if;
  end if;

  if not public.is_valid_slot(new.booking_date, new.time_slot) then
    raise exception 'The restaurant does not take bookings at % on that day.', new.time_slot
      using errcode = 'P0001';
  end if;

  if exists (
    select 1 from public.blocked_dates b
    where b.blocked_date = new.booking_date
      and (b.time_slot is null or b.time_slot = new.time_slot)
  ) then
    raise exception 'Sorry, this date or time is not available.' using errcode = 'P0001';
  end if;

  -- Serialise bookings for the same slot so two guests cannot over-fill it.
  perform pg_advisory_xact_lock(hashtext(new.booking_date::text || new.time_slot));

  select coalesce(sum(guests), 0) into taken
  from public.bookings
  where booking_date = new.booking_date
    and time_slot    = new.time_slot
    and status      <> 'cancelled';

  if taken + new.guests > cfg.max_guests_per_slot then
    raise exception 'Sorry, there is not enough space left at % for % guests.', new.time_slot, new.guests
      using errcode = 'P0001';
  end if;

  return new;
end;
$$;

drop trigger if exists bookings_validate on public.bookings;
create trigger bookings_validate
  before insert on public.bookings
  for each row execute function public.validate_new_booking();

-- -----------------------------------------------------------------------------
--  Public availability (aggregates only, no personal data)
-- -----------------------------------------------------------------------------

create or replace function public.get_availability(p_from date, p_to date)
returns json
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  cfg public.settings%rowtype;
begin
  if p_from is null or p_to is null or p_to < p_from or p_to - p_from > 400 then
    raise exception 'Invalid date range';
  end if;

  select * into cfg from public.settings where id = 1;

  return json_build_object(
    'max_guests_per_slot', cfg.max_guests_per_slot,
    'booking_window_days', cfg.booking_window_days,
    'today',               public.restaurant_today(),
    'blocked', coalesce((
      select json_agg(json_build_object('date', b.blocked_date, 'time_slot', b.time_slot))
      from public.blocked_dates b
      where b.blocked_date between p_from and p_to
    ), '[]'::json),
    'booked', coalesce((
      select json_agg(json_build_object('date', s.booking_date, 'time_slot', s.time_slot, 'guests', s.guests))
      from (
        select booking_date, time_slot, sum(guests)::int as guests
        from public.bookings
        where booking_date between p_from and p_to
          and status <> 'cancelled'
        group by booking_date, time_slot
      ) s
    ), '[]'::json)
  );
end;
$$;

-- -----------------------------------------------------------------------------
--  Privileges + Row Level Security
-- -----------------------------------------------------------------------------

alter table public.bookings      enable row level security;
alter table public.blocked_dates enable row level security;
alter table public.settings      enable row level security;

-- Table-level grants (defence in depth on top of RLS).
revoke all on public.bookings, public.blocked_dates, public.settings from anon, authenticated;
grant insert                         on public.bookings      to anon, authenticated;
grant select, update, delete         on public.bookings      to authenticated;
grant select, insert, update, delete on public.blocked_dates to authenticated;
grant select, update                 on public.settings      to authenticated;

revoke all on function public.get_availability(date, date) from public;
grant execute on function public.get_availability(date, date) to anon, authenticated;

-- bookings ---------------------------------------------------------------
drop policy if exists "Public can create bookings"  on public.bookings;
drop policy if exists "Staff can read bookings"     on public.bookings;
drop policy if exists "Staff can update bookings"   on public.bookings;
drop policy if exists "Staff can delete bookings"   on public.bookings;

create policy "Public can create bookings" on public.bookings
  for insert to anon, authenticated
  with check (true);  -- content is validated by the bookings_validate trigger

create policy "Staff can read bookings" on public.bookings
  for select to authenticated using (public.is_staff());

create policy "Staff can update bookings" on public.bookings
  for update to authenticated using (public.is_staff()) with check (public.is_staff());

create policy "Staff can delete bookings" on public.bookings
  for delete to authenticated using (public.is_staff());

-- blocked_dates ------------------------------------------------------------
drop policy if exists "Staff manage blocked dates" on public.blocked_dates;
create policy "Staff manage blocked dates" on public.blocked_dates
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- settings -----------------------------------------------------------------
drop policy if exists "Staff read settings"   on public.settings;
drop policy if exists "Staff update settings" on public.settings;
create policy "Staff read settings" on public.settings
  for select to authenticated using (public.is_staff());
create policy "Staff update settings" on public.settings
  for update to authenticated using (public.is_staff()) with check (public.is_staff());
