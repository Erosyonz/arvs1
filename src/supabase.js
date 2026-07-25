import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://oemyywlicpcrndhellnr.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9lbXl5d2xpY3Bjcm5kaGVsbG5yIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ5NzM1MDIsImV4cCI6MjEwMDU0OTUwMn0.Lv7KD_ubLL0eqgO0PcW0msm4tjjMRUA212TQ_xR9sn8";

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
);
