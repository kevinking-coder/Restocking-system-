-- =============================================================================
--  Demo data — run AFTER schema.sql (Supabase → SQL Editor).
--  Dates are relative to "today" in South Africa, so the dashboard always
--  has something to show. Re-running replaces the demo rows (SAS-D…… refs).
-- =============================================================================

-- Seed rows bypass the public validation trigger (they include past,
-- completed bookings that a guest could never create).
alter table public.bookings disable trigger bookings_validate;

delete from public.bookings where reference like 'SAS-D%';

insert into public.bookings
  (reference, booking_date, time_slot, guests, full_name, phone, email, occasion, special_requests, status, created_at)
values
  -- Today
  ('SAS-D7K2QA', public.restaurant_today(),     '07:30',  2, 'Lerato Mokoena',    '+27 71 555 0142', 'lerato.m@example.com',   null,              null,                                         'confirmed', now() - interval '3 days'),
  ('SAS-D4M8RT', public.restaurant_today(),     '12:30',  4, 'Johan van der Merwe','+27 82 555 0199', 'johan.vdm@example.com',  'Business Dinner', 'Quiet table, please. Invoice to company.',   'confirmed', now() - interval '6 days'),
  ('SAS-D9P3LX', public.restaurant_today(),     '18:00',  6, 'Thandiwe Ndlovu',   '+27 73 555 0110', 'thandi.n@example.com',    'Birthday',        'Birthday cake for my mother, she turns 60.', 'pending',   now() - interval '1 day'),
  ('SAS-D2H6VB', public.restaurant_today(),     '19:30',  2, 'Pieter & Anna Botha','+27 83 555 0177', 'botha.family@example.com','Anniversary',     'Window seat if possible.',                   'confirmed', now() - interval '12 days'),
  ('SAS-D5N1CE', public.restaurant_today(),     '20:00',  3, 'Kagiso Maluleke',   '+27 76 555 0164', 'kagiso.m@example.com',    null,              'One guest is vegetarian.',                   'pending',   now() - interval '5 hours'),
  -- Upcoming
  ('SAS-D8W4ZK', public.restaurant_today() + 1, '19:00',  8, 'Nomsa Shabangu',    '+27 72 555 0133', 'nomsa.s@example.com',     'Other',           'Team farewell dinner.',                      'confirmed', now() - interval '4 days'),
  ('SAS-D3J7FG', public.restaurant_today() + 2, '20:30',  2, 'Ruan Pretorius',    '+27 84 555 0188', 'ruan.p@example.com',      'Proposal',        'Please keep it a surprise — ring arrives with dessert.', 'confirmed', now() - interval '9 days'),
  ('SAS-D6Q9YU', public.restaurant_today() + 3, '09:00',  5, 'Fatima Patel',      '+27 79 555 0121', 'fatima.p@example.com',    null,              'High chair for a toddler.',                  'pending',   now() - interval '2 days'),
  ('SAS-D1T5MN', public.restaurant_today() + 5, '13:00', 12, 'Limpopo Legal Inc.','+27 15 555 0100', 'events@example.com',      'Business Dinner', 'Set menu for 12, two guests gluten-free.',   'confirmed', now() - interval '7 days'),
  ('SAS-D0X2PW', public.restaurant_today() + 6, '18:30',  2, 'Sipho Mathebula',   '+27 74 555 0156', 'sipho.m@example.com',     'Anniversary',     null,                                         'cancelled', now() - interval '8 days'),
  -- Past
  ('SAS-DB4R7S', public.restaurant_today() - 1, '19:00',  4, 'Elena Rossi',       '+27 61 555 0170', 'elena.r@example.com',     'Birthday',        null,                                         'completed', now() - interval '10 days'),
  ('SAS-DC8U2E', public.restaurant_today() - 2, '12:00',  2, 'David Mahlangu',    '+27 65 555 0148', 'david.m@example.com',     null,              null,                                         'completed', now() - interval '6 days');

alter table public.bookings enable trigger bookings_validate;

-- A private event (whole day) and one blocked slot.
delete from public.blocked_dates where reason like '[demo]%';
insert into public.blocked_dates (blocked_date, time_slot, reason) values
  (public.restaurant_today() + 10, null,    '[demo] Private event — restaurant closed'),
  (public.restaurant_today() + 4,  '19:00', '[demo] Chef''s table tasting');

update public.settings set max_guests_per_slot = 40 where id = 1;
