begin;

create extension if not exists pgtap with schema extensions;
select plan(14);

insert into public.projects (
  id, title, slug, status, visibility, published_at
) values
  ('10000000-0000-0000-0000-000000000001', 'Public fixture', 'rls-public-fixture', 'published', 'public', now()),
  ('10000000-0000-0000-0000-000000000002', 'Private fixture', 'rls-private-fixture', 'published', 'private', now()),
  ('10000000-0000-0000-0000-000000000003', 'Draft fixture', 'rls-draft-fixture', 'draft', 'public', null),
  ('10000000-0000-0000-0000-000000000004', 'Protected fixture', 'rls-protected-fixture', 'published', 'protected', now());

insert into public.project_access (project_id, password_hash)
values ('10000000-0000-0000-0000-000000000004', '$scrypt$test$not-a-real-password-hash');

insert into storage.objects (bucket_id, name, metadata)
values (
  'portfolio-private',
  'security-test/private-object.bin',
  '{"mimetype":"application/octet-stream","size":1}'::jsonb
);

select ok(
  (select public = false from storage.buckets where id = 'portfolio-private'),
  'confidential media bucket is not public'
);

select set_config('request.jwt.claims', '{"role":"anon","app_metadata":{}}', true);
set local role anon;

select is(
  (select count(*)::integer from public.projects where id = '10000000-0000-0000-0000-000000000001'),
  1,
  'anonymous visitors can read a published public project'
);
select is(
  (select count(*)::integer from public.projects where id in (
    '10000000-0000-0000-0000-000000000002',
    '10000000-0000-0000-0000-000000000004'
  )),
  0,
  'anonymous visitors cannot read private or client-protected projects'
);
select is(
  (select count(*)::integer from public.projects where id = '10000000-0000-0000-0000-000000000003'),
  0,
  'anonymous visitors cannot read drafts'
);
select is(public.is_portfolio_admin(), false, 'anonymous role is never considered an administrator');
select is(
  (select count(*)::integer from public.project_access where project_id = '10000000-0000-0000-0000-000000000004'),
  0,
  'anonymous role cannot read client access credentials under RLS'
);
select ok(
  (select count(*)::integer = 0 from storage.objects where bucket_id = 'portfolio-private' and name = 'security-test/private-object.bin'),
  'anonymous role cannot read a private storage object'
);

reset role;
select set_config('request.jwt.claims', '{"sub":"20000000-0000-0000-0000-000000000001","role":"authenticated","app_metadata":{}}', true);
set local role authenticated;
select is(
  (select count(*)::integer from public.projects where id = '10000000-0000-0000-0000-000000000002'),
  0,
  'authenticated non-admin cannot read private projects'
);
with changed as (
  update public.projects set title = 'Unauthorized change'
  where id = '10000000-0000-0000-0000-000000000001'
  returning id
)
select is((select count(*)::integer from changed), 0, 'authenticated non-admin cannot modify public projects');
select is(
  (select count(*)::integer from storage.objects where bucket_id = 'portfolio-private' and name = 'security-test/private-object.bin'),
  0,
  'authenticated non-admin cannot read private storage objects'
);

reset role;
select set_config(
  'request.jwt.claims',
  '{"sub":"20000000-0000-0000-0000-000000000002","role":"authenticated","app_metadata":{"role":"admin"}}',
  true
);
set local role authenticated;
select is(
  (select count(*)::integer from public.projects where id = '10000000-0000-0000-0000-000000000002'),
  1,
  'administrator can read private projects'
);
with changed as (
  update public.projects set title = 'Admin update'
  where id = '10000000-0000-0000-0000-000000000002'
  returning id
)
select is((select count(*)::integer from changed), 1, 'administrator can update projects');
select is(
  (select count(*)::integer from public.project_access where project_id = '10000000-0000-0000-0000-000000000004'),
  1,
  'administrator can manage client access records'
);
select is(
  (select count(*)::integer from storage.objects where bucket_id = 'portfolio-private' and name = 'security-test/private-object.bin'),
  1,
  'administrator can read protected Storage metadata'
);

reset role;
select * from finish();
rollback;
