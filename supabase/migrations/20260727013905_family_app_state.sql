-- The application keeps a family-scoped, validated UI state snapshot so every
-- existing feature persists across devices while normalized records can be
-- incrementally projected into the broader domain model.
create table public.family_app_states (
  family_id uuid primary key references public.families(id) on delete cascade,
  state jsonb not null check (jsonb_typeof(state) = 'object'),
  updated_by uuid not null references public.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.family_app_states enable row level security;

create policy "family_app_states_select" on public.family_app_states
  for select to authenticated
  using (private.has_family_access(family_id, 'profile', 'view'));

create policy "family_app_states_insert" on public.family_app_states
  for insert to authenticated
  with check (
    private.has_family_access(family_id, 'profile', 'edit')
    and updated_by = (select auth.uid())
  );

create policy "family_app_states_update" on public.family_app_states
  for update to authenticated
  using (private.has_family_access(family_id, 'profile', 'edit'))
  with check (
    private.has_family_access(family_id, 'profile', 'edit')
    and updated_by = (select auth.uid())
  );

grant select, insert, update on public.family_app_states to authenticated;
revoke all on public.family_app_states from anon;

create index family_app_states_updated_by_idx on public.family_app_states(updated_by);
