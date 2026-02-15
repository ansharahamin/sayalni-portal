
// Supabase Configuration
// Replace these with your actual Supabase project credentials
// Get them from: https://app.supabase.com/project/[your-project]/settings/api

const supabaseUrl = 'https://vnyqxrgwndiuwhttfiwv.supabase.co';
const supabaseKey = 'sb_publishable_VHIvZas93tfUbuN06p0YBA_GLQuU02I';

// Initialize Supabase Client using ES6 import
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';

export const supabase = createClient(supabaseUrl, supabaseKey);

// Make it available globally for debugging
window.supabase = supabase;
