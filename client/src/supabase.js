import { createClient } from '@supabase/supabase-js';

// These two values come from the file client/.env (see README / setup steps).
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

// If the keys are missing the website still works, it just can't show booked days.
export const supabase = url && key ? createClient(url, key) : null;
