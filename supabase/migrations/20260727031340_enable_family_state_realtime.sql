-- Existing row-level policies restrict Realtime events to active family members.
alter publication supabase_realtime add table public.family_app_states;
