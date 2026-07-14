begin;

create extension if not exists pgtap with schema extensions;
select plan(5);

insert into auth.users (id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
values
  ('10000000-0000-0000-0000-000000000001', 'authenticated', 'authenticated', 'owner-a@example.test', 'not-a-real-password', now(), '{}'::jsonb, '{}'::jsonb, now(), now()),
  ('20000000-0000-0000-0000-000000000002', 'authenticated', 'authenticated', 'owner-b@example.test', 'not-a-real-password', now(), '{}'::jsonb, '{}'::jsonb, now(), now());

insert into public.users (id, display_name)
values
  ('10000000-0000-0000-0000-000000000001', 'Family A Owner'),
  ('20000000-0000-0000-0000-000000000002', 'Family B Owner');

insert into public.families (id, name, created_by)
values
  ('a0000000-0000-0000-0000-000000000001', 'Family A', '10000000-0000-0000-0000-000000000001'),
  ('b0000000-0000-0000-0000-000000000002', 'Family B', '20000000-0000-0000-0000-000000000002');

insert into public.family_members (family_id, user_id, role, permissions)
values
  ('a0000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'family_owner', '{"profile":"edit","logs":"edit","plans":"edit","goals":"edit","appointments":"edit","documents":"edit"}'),
  ('b0000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000002', 'family_owner', '{"profile":"edit","logs":"edit","plans":"edit","goals":"edit","appointments":"edit","documents":"edit"}');

insert into public.children (id, family_id, preferred_name)
values
  ('a1000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'Child A'),
  ('b1000000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000002', 'Child B');

insert into public.daily_logs (family_id, child_id, created_by, category, value)
values
  ('a0000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Mood', 'Content'),
  ('b0000000-0000-0000-0000-000000000002', 'b1000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000002', 'Mood', 'Tender');

create or replace function pg_temp.cross_family_insert_succeeds()
returns boolean
language plpgsql
security invoker
as $$
begin
  insert into public.children (family_id, preferred_name)
  values ('b0000000-0000-0000-0000-000000000002', 'Unauthorized child');
  return true;
exception when insufficient_privilege then
  return false;
end;
$$;

select set_config('request.jwt.claims', '{"sub":"10000000-0000-0000-0000-000000000001","role":"authenticated"}', true);
set local role authenticated;

select is((select count(*) from public.families), 1::bigint, 'a user sees only their authorized family');
select is((select count(*) from public.children), 1::bigint, 'a user sees only children in their authorized family');
select is((select count(*) from public.daily_logs), 1::bigint, 'a user sees only logs in their authorized family');
select is(private.is_family_member('b0000000-0000-0000-0000-000000000002'), false, 'membership helper rejects another family');
select is(pg_temp.cross_family_insert_succeeds(), false, 'RLS blocks an insert into another family');

select * from finish();
rollback;
