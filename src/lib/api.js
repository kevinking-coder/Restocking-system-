/**
 * Single data API used by the whole app.
 * Talks to Supabase when VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are set,
 * otherwise falls back to the in-browser demo backend.
 */
import { supabase } from './supabase';
import { demoBackend } from './demoStore';
import { generateReference } from './reference';

export const isDemoMode = !supabase;

const check = ({ data, error }) => {
  if (error) throw new Error(error.message);
  return data;
};

const supabaseBackend = {
  async getAvailability(from, to) {
    return check(await supabase.rpc('get_availability', { p_from: from, p_to: to }));
  },

  async createBooking(input) {
    // The public cannot read bookings back (RLS), so the reference is generated
    // here and the row is inserted without returning it.
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const booking = { ...input, reference: generateReference() };
      const { error } = await supabase.from('bookings').insert(booking);
      if (!error) return { ...booking, status: 'pending', created_at: new Date().toISOString() };
      if (error.code !== '23505') throw new Error(error.message); // retry only on duplicate reference
    }
    throw new Error('Could not create booking, please try again.');
  },

  async getSession() {
    const { data } = await supabase.auth.getSession();
    return data.session;
  },

  async signIn(email, password) {
    return check(await supabase.auth.signInWithPassword({ email, password })).session;
  },

  async signOut() {
    await supabase.auth.signOut();
  },

  async listBookings() {
    return check(
      await supabase
        .from('bookings')
        .select('*')
        .order('booking_date', { ascending: true })
        .order('time_slot', { ascending: true })
        .limit(2000),
    );
  },

  async updateBooking(id, patch) {
    return check(await supabase.from('bookings').update(patch).eq('id', id).select().single());
  },

  async listBlocked() {
    return check(await supabase.from('blocked_dates').select('*').order('blocked_date'));
  },

  async addBlocked(row) {
    const { data, error } = await supabase
      .from('blocked_dates')
      .insert({ ...row, time_slot: row.time_slot || null })
      .select()
      .single();
    if (error?.code === '23505') throw new Error('That date / time is already blocked.');
    if (error) throw new Error(error.message);
    return data;
  },

  async removeBlocked(id) {
    check(await supabase.from('blocked_dates').delete().eq('id', id));
  },

  async getSettings() {
    return check(await supabase.from('settings').select('*').eq('id', 1).single());
  },

  async updateSettings(patch) {
    return check(await supabase.from('settings').update(patch).eq('id', 1).select().single());
  },
};

export const api = isDemoMode ? demoBackend : supabaseBackend;
