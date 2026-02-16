
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://hcddewzvciylyfirjohi.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhjZGRld3p2Y2l5bHlmaXJqb2hpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzEyMjkzOTYsImV4cCI6MjA4NjgwNTM5Nn0.7V5MiOaRTzK73kuTMjyL4QOk6wPrmCKmjTszPieWhzQ';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
