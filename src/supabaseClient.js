import { createClient } from '@supabase/supabase-js';

// 🔥 USA tus claves reales de Supabase
// Ve a: Project Settings → API → Project URL + anon key
export const supabase = createClient(
  'https://fqenrvjpmhdrluylwgkj.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZxZW5ydmpwbWhkcmx1eWx3Z2tqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM2NjY0MDUsImV4cCI6MjA3OTI0MjQwNX0.o_uNAACNidCePS1O1BVdUoFX1OcJBIrn9gMkE7G9REY'
);
