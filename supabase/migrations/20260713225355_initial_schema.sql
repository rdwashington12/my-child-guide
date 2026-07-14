-- My Child Guide initial data model
-- Every family-scoped table has RLS enabled. Authorization is based on
-- immutable membership rows, never user-editable auth metadata.

create extension if not exists pgcrypto;
create schema if not exists private;

create type public.family_role as enum ('family_owner', 'co_parent', 'caregiver', 'teacher', 'therapist', 'healthcare_viewer');
create type public.access_level as enum ('none', 'view', 'edit');
create type public.invitation_status as enum ('pending', 'accepted', 'expired', 'revoked');

create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.families (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 160),
  created_by uuid not null references public.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.family_members (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  role public.family_role not null,
  permissions jsonb not null default '{"profile":"view","logs":"view","plans":"view","goals":"view","appointments":"view","documents":"none"}'::jsonb,
  is_active boolean not null default true,
  joined_at timestamptz not null default now(),
  unique (family_id, user_id),
  constraint valid_permissions check (jsonb_typeof(permissions) = 'object')
);

create table public.children (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  preferred_name text not null check (char_length(preferred_name) between 1 and 120),
  birthdate date,
  pronouns text,
  photo_path text,
  priorities text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.child_profiles (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  child_id uuid not null unique references public.children(id) on delete cascade,
  strengths text[] not null default '{}',
  interests text[] not null default '{}',
  stress_signals text[] not null default '{}',
  things_to_avoid text[] not null default '{}',
  daily_living_needs text[] not null default '{}',
  food_and_allergies text,
  safety_information text,
  emergency_contacts jsonb not null default '[]'::jsonb,
  share_sections text[] not null default '{}',
  updated_at timestamptz not null default now()
);

create table public.communication_preferences (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  child_id uuid not null references public.children(id) on delete cascade,
  method text not null,
  details text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.sensory_preferences (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  child_id uuid not null references public.children(id) on delete cascade,
  sense_area text not null,
  preference text not null,
  response_type text not null check (response_type in ('seeks', 'avoids', 'supports', 'neutral')),
  created_at timestamptz not null default now()
);

create table public.support_strategies (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  child_id uuid not null references public.children(id) on delete cascade,
  title text not null,
  description text,
  context_tags text[] not null default '{}',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.safety_plans (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  child_id uuid not null unique references public.children(id) on delete cascade,
  early_signs text[] not null default '{}',
  communication_preferences text[] not null default '{}',
  helpful_phrases text[] not null default '{}',
  things_to_avoid text[] not null default '{}',
  sensory_tools text[] not null default '{}',
  preferred_safe_space text,
  regulation_activities text[] not null default '{}',
  emergency_contacts jsonb not null default '[]'::jsonb,
  safety_instructions text[] not null default '{}',
  updated_at timestamptz not null default now()
);

create table public.daily_logs (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  child_id uuid not null references public.children(id) on delete cascade,
  created_by uuid not null references public.users(id) on delete restrict,
  category text not null,
  value text not null,
  note text,
  occurred_at timestamptz not null default now(),
  shared boolean not null default true,
  attachment_paths text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table public.event_logs (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  child_id uuid not null references public.children(id) on delete cascade,
  created_by uuid not null references public.users(id) on delete restrict,
  context_before text not null,
  possible_need text not null,
  observed_event text not null,
  strategies_tried text[] not null default '{}',
  appeared_to_help text,
  recovery_minutes integer check (recovery_minutes between 0 and 1440),
  occurred_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table public.private_notes (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  child_id uuid not null references public.children(id) on delete cascade,
  created_by uuid not null references public.users(id) on delete cascade,
  subject_type text not null,
  subject_id uuid not null,
  note text not null,
  created_at timestamptz not null default now()
);

create table public.routines (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  child_id uuid not null references public.children(id) on delete cascade,
  title text not null,
  time_label text,
  preferred_next_activity text,
  assigned_to uuid references public.family_members(id) on delete set null,
  child_facing boolean not null default true,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.routine_steps (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  routine_id uuid not null references public.routines(id) on delete cascade,
  title text not null,
  image_path text,
  icon text,
  parent_instruction text,
  timer_seconds integer check (timer_seconds is null or timer_seconds between 0 and 86400),
  alternate_step text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.goals (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  child_id uuid not null references public.children(id) on delete cascade,
  title text not null,
  next_step text not null,
  why_it_matters text,
  status text not null default 'active' check (status in ('active', 'paused', 'celebrated')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.goal_updates (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  goal_id uuid not null references public.goals(id) on delete cascade,
  created_by uuid not null references public.users(id) on delete restrict,
  support_level text not null check (support_level in ('attempted', 'full_support', 'some_support', 'independent')),
  strategy_used text,
  note text,
  evidence_path text,
  created_at timestamptz not null default now()
);

create table public.care_team_members (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  linked_family_member_id uuid references public.family_members(id) on delete set null,
  name text not null,
  email text,
  phone text,
  role public.family_role not null,
  organization text,
  created_at timestamptz not null default now()
);

create table public.handoff_reports (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  child_id uuid not null references public.children(id) on delete cascade,
  created_by uuid not null references public.users(id) on delete restrict,
  recipient_member_ids uuid[] not null default '{}',
  summary jsonb not null default '{}'::jsonb,
  positive_moment text,
  important_reminder text,
  read_by uuid[] not null default '{}',
  created_at timestamptz not null default now()
);

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  child_id uuid not null references public.children(id) on delete cascade,
  title text not null,
  provider text,
  starts_at timestamptz not null,
  location text,
  notes text,
  parent_questions text[] not null default '{}',
  visible_to_roles public.family_role[] not null default array['family_owner','co_parent']::public.family_role[],
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  child_id uuid references public.children(id) on delete cascade,
  uploaded_by uuid not null references public.users(id) on delete restrict,
  name text not null,
  category text not null,
  storage_path text not null unique,
  content_type text,
  size_bytes bigint check (size_bytes is null or size_bytes >= 0),
  shared boolean not null default false,
  expires_on date,
  created_at timestamptz not null default now()
);

create table public.medications (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  child_id uuid not null references public.children(id) on delete cascade,
  name text not null,
  schedule_note text,
  prescribing_provider text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.reminders (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  child_id uuid references public.children(id) on delete cascade,
  created_by uuid not null references public.users(id) on delete restrict,
  title text not null,
  reminder_type text not null,
  due_at timestamptz not null,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.generated_reports (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  child_id uuid not null references public.children(id) on delete cascade,
  created_by uuid not null references public.users(id) on delete restrict,
  report_type text not null,
  date_range tstzrange,
  included_sections text[] not null default '{}',
  content jsonb not null default '{}'::jsonb,
  storage_path text,
  parent_reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  invited_by uuid not null references public.users(id) on delete restrict,
  email text not null,
  role public.family_role not null,
  permissions jsonb not null default '{}'::jsonb,
  token_hash text not null unique,
  status public.invitation_status not null default 'pending',
  expires_at timestamptz not null,
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.consent_records (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  consent_type text not null,
  version text not null,
  granted boolean not null,
  recorded_at timestamptz not null default now(),
  withdrawn_at timestamptz
);

create table public.audit_events (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  actor_user_id uuid references public.users(id) on delete set null,
  action text not null,
  target_type text not null,
  target_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  ip_hash text,
  created_at timestamptz not null default now()
);

create or replace function private.is_family_member(target_family_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (select auth.uid()) is not null and exists (
    select 1 from public.family_members fm
    where fm.family_id = target_family_id
      and fm.user_id = (select auth.uid())
      and fm.is_active
  );
$$;

create or replace function private.has_family_access(target_family_id uuid, area text, requested public.access_level)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (select auth.uid()) is not null and exists (
    select 1 from public.family_members fm
    where fm.family_id = target_family_id
      and fm.user_id = (select auth.uid())
      and fm.is_active
      and (
        fm.role = 'family_owner'
        or case requested
          when 'view' then coalesce(fm.permissions ->> area, 'none') in ('view', 'edit')
          when 'edit' then coalesce(fm.permissions ->> area, 'none') = 'edit'
          else false
        end
      )
  );
$$;

create or replace function private.is_parent(target_family_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (select auth.uid()) is not null and exists (
    select 1 from public.family_members fm
    where fm.family_id = target_family_id
      and fm.user_id = (select auth.uid())
      and fm.is_active
      and fm.role in ('family_owner', 'co_parent')
  );
$$;

revoke all on function private.is_family_member(uuid) from public;
revoke all on function private.has_family_access(uuid, text, public.access_level) from public;
revoke all on function private.is_parent(uuid) from public;
grant usage on schema private to authenticated;
grant execute on function private.is_family_member(uuid) to authenticated;
grant execute on function private.has_family_access(uuid, text, public.access_level) to authenticated;
grant execute on function private.is_parent(uuid) to authenticated;

create index family_members_user_family_idx on public.family_members(user_id, family_id) where is_active;
create index children_family_idx on public.children(family_id);
create index daily_logs_child_time_idx on public.daily_logs(child_id, occurred_at desc);
create index event_logs_child_time_idx on public.event_logs(child_id, occurred_at desc);
create index routines_child_idx on public.routines(child_id) where active;
create index goals_child_idx on public.goals(child_id) where status = 'active';
create index documents_family_child_idx on public.documents(family_id, child_id, created_at desc);
create index reminders_due_idx on public.reminders(family_id, due_at) where completed_at is null;
create index audit_events_family_time_idx on public.audit_events(family_id, created_at desc);

alter table public.users enable row level security;
alter table public.families enable row level security;
alter table public.family_members enable row level security;

create policy "users_select_self" on public.users for select to authenticated using ((select auth.uid()) = id);
create policy "users_insert_self" on public.users for insert to authenticated with check ((select auth.uid()) = id);
create policy "users_update_self" on public.users for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "families_select_members" on public.families for select to authenticated using (private.is_family_member(id));
create policy "families_insert_creator" on public.families for insert to authenticated with check (created_by = (select auth.uid()));
create policy "families_update_owner" on public.families for update to authenticated using (private.has_family_access(id, 'profile', 'edit')) with check (private.has_family_access(id, 'profile', 'edit'));
create policy "families_delete_owner" on public.families for delete to authenticated using (exists (select 1 from public.family_members fm where fm.family_id = id and fm.user_id = (select auth.uid()) and fm.role = 'family_owner'));

create policy "members_select_family" on public.family_members for select to authenticated using (private.is_family_member(family_id));
create policy "members_insert_owner" on public.family_members for insert to authenticated with check (
  (user_id = (select auth.uid()) and role = 'family_owner' and exists (select 1 from public.families f where f.id = family_id and f.created_by = (select auth.uid())))
  or private.has_family_access(family_id, 'profile', 'edit')
);
create policy "members_update_owner" on public.family_members for update to authenticated using (private.has_family_access(family_id, 'profile', 'edit')) with check (private.has_family_access(family_id, 'profile', 'edit'));
create policy "members_delete_owner" on public.family_members for delete to authenticated using (private.has_family_access(family_id, 'profile', 'edit'));

do $$
declare
  table_name text;
  area text;
begin
  for table_name, area in
    select * from (values
      ('children','profile'), ('child_profiles','profile'), ('communication_preferences','profile'),
      ('sensory_preferences','profile'), ('support_strategies','plans'), ('safety_plans','plans'),
      ('daily_logs','logs'), ('event_logs','logs'), ('routines','plans'), ('routine_steps','plans'),
      ('goals','goals'), ('goal_updates','goals'), ('care_team_members','profile'),
      ('handoff_reports','logs'), ('appointments','appointments'), ('documents','documents'),
      ('medications','profile'), ('reminders','appointments'), ('generated_reports','documents'),
      ('invitations','profile'), ('consent_records','profile')
    ) as scoped_tables(table_name, area)
  loop
    execute format('alter table public.%I enable row level security', table_name);
    execute format('create policy %I on public.%I for select to authenticated using (private.has_family_access(family_id, %L, ''view''))', table_name || '_select', table_name, area);
    execute format('create policy %I on public.%I for insert to authenticated with check (private.has_family_access(family_id, %L, ''edit''))', table_name || '_insert', table_name, area);
    execute format('create policy %I on public.%I for update to authenticated using (private.has_family_access(family_id, %L, ''edit'')) with check (private.has_family_access(family_id, %L, ''edit''))', table_name || '_update', table_name, area, area);
    execute format('create policy %I on public.%I for delete to authenticated using (private.has_family_access(family_id, %L, ''edit''))', table_name || '_delete', table_name, area);
  end loop;
end $$;

alter table public.private_notes enable row level security;
create policy "private_notes_select_parents" on public.private_notes for select to authenticated using (private.is_parent(family_id));
create policy "private_notes_insert_parents" on public.private_notes for insert to authenticated with check (private.is_parent(family_id) and created_by = (select auth.uid()));
create policy "private_notes_update_creator" on public.private_notes for update to authenticated using (private.is_parent(family_id) and created_by = (select auth.uid())) with check (private.is_parent(family_id) and created_by = (select auth.uid()));
create policy "private_notes_delete_creator" on public.private_notes for delete to authenticated using (private.is_parent(family_id) and created_by = (select auth.uid()));

alter table public.audit_events enable row level security;
create policy "audit_select_owner" on public.audit_events for select to authenticated using (exists (select 1 from public.family_members fm where fm.family_id = audit_events.family_id and fm.user_id = (select auth.uid()) and fm.role = 'family_owner'));
create policy "audit_insert_member" on public.audit_events for insert to authenticated with check (private.is_family_member(family_id) and (actor_user_id is null or actor_user_id = (select auth.uid())));

grant select, insert, update, delete on all tables in schema public to authenticated;
revoke all on all tables in schema public from anon;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('family-documents', 'family-documents', false, 10485760, array['application/pdf','image/jpeg','image/png','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy "family_documents_select" on storage.objects for select to authenticated
using (bucket_id = 'family-documents' and private.has_family_access(((storage.foldername(name))[1])::uuid, 'documents', 'view'));
create policy "family_documents_insert" on storage.objects for insert to authenticated
with check (bucket_id = 'family-documents' and private.has_family_access(((storage.foldername(name))[1])::uuid, 'documents', 'edit'));
create policy "family_documents_update" on storage.objects for update to authenticated
using (bucket_id = 'family-documents' and private.has_family_access(((storage.foldername(name))[1])::uuid, 'documents', 'edit'))
with check (bucket_id = 'family-documents' and private.has_family_access(((storage.foldername(name))[1])::uuid, 'documents', 'edit'));
create policy "family_documents_delete" on storage.objects for delete to authenticated
using (bucket_id = 'family-documents' and private.has_family_access(((storage.foldername(name))[1])::uuid, 'documents', 'edit'));
