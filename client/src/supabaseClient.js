import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey || supabaseUrl === 'YOUR_SUPABASE_URL') {
  console.warn('⚠️ Supabase credentials missing or invalid. Check your .env file.');
}

export const supabase = createClient(supabaseUrl ?? '', supabaseKey ?? '');

export default supabase;
