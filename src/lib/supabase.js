import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

/** Null when Supabase is not configured — the app then runs in local demo mode. */
export const supabase = url && anonKey ? createClient(url, anonKey) : null;
