import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY;

// Check if Supabase is configured
const isValidUrl = supabaseUrl && supabaseUrl !== 'your_supabase_url_here' && supabaseUrl.includes('supabase.co');
const isValidKey = supabaseKey && supabaseKey !== 'your_service_key_here' && supabaseKey.startsWith('sb_');

if (isValidUrl && isValidKey) {
  console.log('✅ Supabase connected');
  export const supabase = createClient(supabaseUrl, supabaseKey);
  export const isSupabaseEnabled = true;
} else {
  console.log('⚠️ Supabase not configured - running in limited mode');
  console.log('💡 Auth and database features disabled. Estimate calculator still works!');
  export const supabase = null;
  export const isSupabaseEnabled = false;
}