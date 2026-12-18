import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://slzveaquzumdiuazekoy.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNsenZlYXF1enVtZGl1YXpla295Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc1NDkxMjQsImV4cCI6MjExMzEyNTEyNH0.mnLGwpC9VtJt7sbeyNN7FsXJ3vpIH9xy3Iho3Wedva4';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
