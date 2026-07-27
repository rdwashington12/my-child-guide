-- Secure first-run provisioning and indexes for the authenticated app.
-- This function is intentionally the only SECURITY DEFINER function in public:
-- it requires an authenticated caller, creates records exclusively for that caller,
-- and is not executable by anon or PUBLIC.

alter table public.routine_steps
  add column if not exists completed_at timestamptz;

create table if not exists public.dismissed_insights (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  child_id uuid not null references public.children(id) on delete cascade,
  insight_id text not null check (char_length(insight_id) between 1 and 160),
  dismissed_by uuid not null references public.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (dismissed_by, insight_id)
);

alter table public.dismissed_insights enable row level security;

create policy "dismissed_insights_select" on public.dismissed_insights
  for select to authenticated
  using (private.has_family_access(family_id, 'profile', 'view'));

create policy "dismissed_insights_insert" on public.dismissed_insights
  for insert to authenticated
  with check (
    private.has_family_access(family_id, 'profile', 'edit')
    and dismissed_by = (select auth.uid())
  );

create policy "dismissed_insights_delete" on public.dismissed_insights
  for delete to authenticated
  using (
    private.has_family_access(family_id, 'profile', 'edit')
    and dismissed_by = (select auth.uid())
  );

grant select, insert, delete on public.dismissed_insights to authenticated;
revoke all on public.dismissed_insights from anon;

create or replace function public.bootstrap_family(
  p_display_name text,
  p_family_name text,
  p_child_name text,
  p_birthdate date default null,
  p_pronouns text default null,
  p_strengths text[] default '{}',
  p_priorities text[] default '{}',
  p_routine_title text default null
)
returns table (family_id uuid, child_id uuid)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_family_id uuid;
  v_child_id uuid;
  v_routine_id uuid;
  v_display_name text := btrim(coalesce(p_display_name, ''));
  v_family_name text := btrim(coalesce(p_family_name, ''));
  v_child_name text := btrim(coalesce(p_child_name, ''));
  v_routine_title text := nullif(btrim(coalesce(p_routine_title, '')), '');
  v_owner_permissions jsonb := jsonb_build_object(
    'profile', 'edit', 'logs', 'edit', 'plans', 'edit',
    'goals', 'edit', 'appointments', 'edit', 'documents', 'edit'
  );
begin
  if v_user_id is null then
    raise exception 'Authentication is required';
  end if;

  if exists (
    select 1 from public.family_members fm
    where fm.user_id = v_user_id and fm.is_active
  ) then
    raise exception 'This account already has a family. Use the app to add another child.';
  end if;

  if char_length(v_display_name) not between 1 and 120
    or char_length(v_family_name) not between 1 and 160
    or char_length(v_child_name) not between 1 and 120
    or (v_routine_title is not null and char_length(v_routine_title) > 160)
    or cardinality(coalesce(p_strengths, '{}')) > 25
    or cardinality(coalesce(p_priorities, '{}')) > 25
    or exists (select 1 from unnest(coalesce(p_strengths, '{}')) item where char_length(btrim(item)) not between 1 and 240)
    or exists (select 1 from unnest(coalesce(p_priorities, '{}')) item where char_length(btrim(item)) not between 1 and 240)
  then
    raise exception 'One or more onboarding values are invalid';
  end if;

  insert into public.users (id, display_name)
  values (v_user_id, v_display_name);

  insert into public.families (name, created_by)
  values (v_family_name, v_user_id)
  returning id into v_family_id;

  insert into public.family_members (family_id, user_id, role, permissions)
  values (v_family_id, v_user_id, 'family_owner', v_owner_permissions);

  insert into public.children (family_id, preferred_name, birthdate, pronouns, priorities)
  values (
    v_family_id,
    v_child_name,
    p_birthdate,
    nullif(btrim(coalesce(p_pronouns, '')), ''),
    array(select btrim(item) from unnest(coalesce(p_priorities, '{}')) item)
  )
  returning id into v_child_id;

  insert into public.child_profiles (family_id, child_id, strengths)
  values (
    v_family_id,
    v_child_id,
    array(select btrim(item) from unnest(coalesce(p_strengths, '{}')) item)
  );

  insert into public.safety_plans (family_id, child_id)
  values (v_family_id, v_child_id);

  if v_routine_title is not null then
    insert into public.routines (family_id, child_id, title, child_facing)
    values (v_family_id, v_child_id, v_routine_title, true)
    returning id into v_routine_id;

    insert into public.routine_steps (family_id, routine_id, title, sort_order)
    values
      (v_family_id, v_routine_id, 'Get ready', 1),
      (v_family_id, v_routine_id, 'Complete the routine', 2),
      (v_family_id, v_routine_id, 'Celebrate the win', 3);
  end if;

  insert into public.audit_events (family_id, actor_user_id, action, target_type, target_id, metadata)
  values (v_family_id, v_user_id, 'family_bootstrapped', 'family', v_family_id, jsonb_build_object('child_id', v_child_id));

  return query select v_family_id, v_child_id;
end;
$$;

revoke all on function public.bootstrap_family(text, text, text, date, text, text[], text[], text) from public;
revoke all on function public.bootstrap_family(text, text, text, date, text, text[], text[], text) from anon;
grant execute on function public.bootstrap_family(text, text, text, date, text, text[], text[], text) to authenticated;

create index if not exists families_created_by_idx on public.families(created_by);
create index if not exists family_members_family_idx on public.family_members(family_id) where is_active;
create index if not exists child_profiles_family_idx on public.child_profiles(family_id);
create index if not exists communication_preferences_family_child_idx on public.communication_preferences(family_id, child_id);
create index if not exists sensory_preferences_family_child_idx on public.sensory_preferences(family_id, child_id);
create index if not exists support_strategies_family_child_idx on public.support_strategies(family_id, child_id) where active;
create index if not exists safety_plans_family_idx on public.safety_plans(family_id);
create index if not exists daily_logs_family_time_idx on public.daily_logs(family_id, occurred_at desc);
create index if not exists daily_logs_created_by_idx on public.daily_logs(created_by);
create index if not exists event_logs_family_time_idx on public.event_logs(family_id, occurred_at desc);
create index if not exists event_logs_created_by_idx on public.event_logs(created_by);
create index if not exists private_notes_family_child_idx on public.private_notes(family_id, child_id, created_at desc);
create index if not exists routines_family_child_idx on public.routines(family_id, child_id) where active;
create index if not exists routines_assigned_to_idx on public.routines(assigned_to) where assigned_to is not null;
create index if not exists routine_steps_family_idx on public.routine_steps(family_id);
create index if not exists routine_steps_routine_idx on public.routine_steps(routine_id, sort_order);
create index if not exists goals_family_child_idx on public.goals(family_id, child_id) where status = 'active';
create index if not exists goal_updates_family_goal_idx on public.goal_updates(family_id, goal_id, created_at desc);
create index if not exists goal_updates_created_by_idx on public.goal_updates(created_by);
create index if not exists care_team_members_family_idx on public.care_team_members(family_id);
create index if not exists care_team_members_linked_member_idx on public.care_team_members(linked_family_member_id) where linked_family_member_id is not null;
create index if not exists handoff_reports_family_child_idx on public.handoff_reports(family_id, child_id, created_at desc);
create index if not exists handoff_reports_created_by_idx on public.handoff_reports(created_by);
create index if not exists appointments_family_child_start_idx on public.appointments(family_id, child_id, starts_at);
create index if not exists medications_family_child_idx on public.medications(family_id, child_id) where active;
create index if not exists reminders_created_by_idx on public.reminders(created_by);
create index if not exists reports_family_child_created_idx on public.generated_reports(family_id, child_id, created_at desc);
create index if not exists reports_created_by_idx on public.generated_reports(created_by);
create index if not exists invitations_family_status_idx on public.invitations(family_id, status, expires_at);
create index if not exists invitations_invited_by_idx on public.invitations(invited_by);
create index if not exists consent_records_family_user_idx on public.consent_records(family_id, user_id, recorded_at desc);
create index if not exists dismissed_insights_family_child_idx on public.dismissed_insights(family_id, child_id, created_at desc);
