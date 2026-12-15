create extension if not exists pgcrypto with schema extensions;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.is_portfolio_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

revoke all on function public.is_portfolio_admin() from public;
grant execute on function public.is_portfolio_admin() to anon, authenticated, service_role;

create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  full_name text not null default 'José Antonio Tomás Naranjo',
  role text not null default '3D Artist & Rigger',
  bio text not null default '',
  journey text not null default '',
  specialties text[] not null default '{}',
  tools text[] not null default '{}',
  avatar_path text,
  avatar_alt text not null default '',
  social_links jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null,
  content_type text not null check (content_type in ('project', 'publication', 'resource')),
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (content_type, slug)
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text not null default '',
  body text not null default '',
  category_id uuid references public.categories(id) on delete set null,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  visibility text not null default 'public' check (visibility in ('public', 'private', 'protected')),
  featured boolean not null default false,
  sort_order integer not null default 0,
  cover_path text,
  cover_alt text not null default '',
  cover_bucket text not null default 'portfolio-private'
    check (cover_bucket = 'portfolio-private'),
  video_url text,
  external_url text,
  tools text[] not null default '{}',
  published_at timestamptz,
  meta_title text,
  meta_description text,
  social_image_path text,
  access_version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index projects_public_listing_idx
  on public.projects (featured desc, sort_order, published_at desc, id)
  where status = 'published' and visibility = 'public';
create index projects_category_idx on public.projects (category_id, featured desc, sort_order, published_at desc)
  where status = 'published' and visibility = 'public';

create or replace function public.move_project(p_project_id uuid, p_direction text)
returns void
language plpgsql
set search_path = ''
as $$
declare
  project_ids uuid[];
  current_position integer;
  next_position integer;
  temporary_id uuid;
  position_index integer;
begin
  if not public.is_portfolio_admin() then
    raise exception 'Administrator permission required';
  end if;
  if p_direction not in ('up', 'down') then
    raise exception 'Invalid direction';
  end if;
  perform pg_advisory_xact_lock(hashtext('portfolio-project-order'));
  select array_agg(id order by sort_order, created_at, id)
    into project_ids
    from public.projects;
  current_position := array_position(project_ids, p_project_id);
  if current_position is null then
    raise exception 'Project not found';
  end if;
  next_position := current_position + case when p_direction = 'up' then -1 else 1 end;
  if next_position < 1 or next_position > cardinality(project_ids) then
    return;
  end if;
  temporary_id := project_ids[current_position];
  project_ids[current_position] := project_ids[next_position];
  project_ids[next_position] := temporary_id;
  for position_index in 1..cardinality(project_ids) loop
    update public.projects
      set sort_order = position_index * 100
      where id = project_ids[position_index];
  end loop;
end;
$$;
revoke all on function public.move_project(uuid, text) from public;
grant execute on function public.move_project(uuid, text) to authenticated;

create table public.project_assets (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  storage_bucket text not null default 'portfolio-private' check (storage_bucket = 'portfolio-private'),
  storage_path text not null,
  alt_text text not null default '',
  caption text not null default '',
  media_type text not null default 'image' check (media_type in ('image', 'video', 'video_url')),
  external_url text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index project_assets_project_idx on public.project_assets (project_id, sort_order);

create table public.project_access (
  project_id uuid primary key references public.projects(id) on delete cascade,
  password_hash text not null,
  updated_at timestamptz not null default now()
);

create table public.publications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  platform_label text not null default '',
  platform text not null default 'other' check (platform in ('instagram', 'artstation', 'youtube', 'threads', 'other')),
  presentation text not null default 'card' check (presentation in ('card', 'embed', 'video')),
  cover_path text,
  cover_alt text not null default '',
  video_url text,
  source_url text,
  category_id uuid references public.categories(id) on delete set null,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  featured boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index publications_listing_idx on public.publications (featured desc, published_at desc)
  where status = 'published';

create table public.resources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  resource_type text not null default 'download' check (resource_type in ('link', 'tutorial', 'download')),
  category_id uuid references public.categories(id) on delete set null,
  cover_path text,
  cover_alt text not null default '',
  storage_bucket text default 'portfolio-private' check (storage_bucket is null or storage_bucket = 'portfolio-private'),
  file_path text,
  file_name text,
  mime_type text,
  file_size bigint check (file_size is null or file_size <= 26214400),
  external_url text,
  tags text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (file_path is not null or external_url is not null or status <> 'published')
);
create index resources_listing_idx on public.resources (created_at desc) where status = 'published';

create table public.site_settings (
  singleton boolean primary key default true check (singleton),
  site_title text not null default 'José Tomás — 3D Artist & Rigger',
  site_description text not null default 'Portfolio de José Antonio Tomás Naranjo, 3D Artist & Rigger.',
  privacy_policy_text text not null default '',
  legal_notice_text text not null default '',
  social_image_path text,
  privacy_policy_url text,
  legal_notice_url text,
  updated_at timestamptz not null default now()
);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (char_length(email) between 5 and 254),
  subject text not null check (char_length(subject) between 2 and 180),
  message text not null check (char_length(message) between 10 and 5000),
  privacy_accepted boolean not null check (privacy_accepted),
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index contact_messages_inbox_idx on public.contact_messages (created_at desc);

create table public.audit_events (
  id bigint generated always as identity primary key,
  actor_id uuid,
  table_name text not null,
  record_id uuid,
  operation text not null check (operation in ('INSERT', 'UPDATE', 'DELETE')),
  summary text not null,
  occurred_at timestamptz not null default now()
);

create or replace function public.audit_content_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  row_data jsonb;
  record_id_text text;
  record_uuid uuid;
  record_summary text;
begin
  if tg_op = 'DELETE' then
    row_data := to_jsonb(old);
  else
    row_data := to_jsonb(new);
  end if;
  record_id_text := coalesce(row_data ->> 'id', row_data ->> 'project_id');
  if record_id_text is not null then
    record_uuid := record_id_text::uuid;
  end if;
  record_summary := case
    when tg_table_name = 'project_access' then 'Project access credentials changed'
    else coalesce(row_data ->> 'title', row_data ->> 'name', row_data ->> 'full_name', tg_table_name || ' changed')
  end;
  insert into public.audit_events (actor_id, table_name, record_id, operation, summary)
  values (auth.uid(), tg_table_schema || '.' || tg_table_name, record_uuid, tg_op, left(record_summary, 180));
  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

create trigger audit_project_changes
after insert or update or delete on public.projects
for each row execute function public.audit_content_change();
create trigger audit_project_access_changes
after insert or update or delete on public.project_access
for each row execute function public.audit_content_change();
create trigger audit_project_asset_changes
after insert or update or delete on public.project_assets
for each row execute function public.audit_content_change();
create trigger audit_category_changes
after insert or update or delete on public.categories
for each row execute function public.audit_content_change();
create trigger audit_publication_changes
after insert or update or delete on public.publications
for each row execute function public.audit_content_change();
create trigger audit_resource_changes
after insert or update or delete on public.resources
for each row execute function public.audit_content_change();
create trigger audit_profile_changes
after insert or update or delete on public.profiles
for each row execute function public.audit_content_change();
create trigger audit_site_settings_changes
after insert or update or delete on public.site_settings
for each row execute function public.audit_content_change();

create trigger profiles_updated_at before update on public.profiles
for each row execute function public.set_updated_at();
create trigger categories_updated_at before update on public.categories
for each row execute function public.set_updated_at();
create trigger projects_updated_at before update on public.projects
for each row execute function public.set_updated_at();
create trigger publications_updated_at before update on public.publications
for each row execute function public.set_updated_at();
create trigger resources_updated_at before update on public.resources
for each row execute function public.set_updated_at();
create trigger settings_updated_at before update on public.site_settings
for each row execute function public.set_updated_at();
create trigger access_updated_at before update on public.project_access
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.projects enable row level security;
alter table public.project_assets enable row level security;
alter table public.project_access enable row level security;
alter table public.publications enable row level security;
alter table public.resources enable row level security;
alter table public.site_settings enable row level security;
alter table public.contact_messages enable row level security;
alter table public.audit_events enable row level security;

create policy "public profile read" on public.profiles
  for select to anon, authenticated using (true);
create policy "admin profile manage" on public.profiles
  for all to authenticated using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

create policy "active categories are public" on public.categories
  for select to anon, authenticated using (is_active);
create policy "admin categories manage" on public.categories
  for all to authenticated using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

create policy "public published projects" on public.projects
  for select to anon, authenticated
  using (status = 'published' and visibility = 'public');
create policy "admin projects manage" on public.projects
  for all to authenticated using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

create policy "public assets of public projects" on public.project_assets
  for select to anon, authenticated
  using (
    storage_bucket = 'portfolio-private'
    and exists (
      select 1 from public.projects p
      where p.id = project_id and p.status = 'published' and p.visibility = 'public'
    )
  );
create policy "admin project assets manage" on public.project_assets
  for all to authenticated using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

create policy "only admin reads client access" on public.project_access
  for select to authenticated using (public.is_portfolio_admin());
create policy "only admin manages client access" on public.project_access
  for all to authenticated using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

create policy "public published publications" on public.publications
  for select to anon, authenticated using (status = 'published');
create policy "admin publications manage" on public.publications
  for all to authenticated using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

create policy "public published resources" on public.resources
  for select to anon, authenticated using (status = 'published');
create policy "admin resources manage" on public.resources
  for all to authenticated using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

create policy "public site settings read" on public.site_settings
  for select to anon, authenticated using (true);
create policy "admin site settings manage" on public.site_settings
  for all to authenticated using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

create policy "anonymous contact insert" on public.contact_messages
  for insert to anon, authenticated
  with check (
    privacy_accepted = true
    and char_length(name) between 2 and 120
    and char_length(email) between 5 and 254
    and char_length(subject) between 2 and 180
    and char_length(message) between 10 and 5000
  );
create policy "admin contact inbox" on public.contact_messages
  for select to authenticated using (public.is_portfolio_admin());
create policy "admin marks contact read" on public.contact_messages
  for update to authenticated using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());
create policy "admin deletes contact messages" on public.contact_messages
  for delete to authenticated using (public.is_portfolio_admin());

create policy "admin audit log read" on public.audit_events
  for select to authenticated using (public.is_portfolio_admin());

grant select on public.profiles, public.categories, public.projects, public.project_assets,
  public.publications, public.resources, public.site_settings to anon, authenticated;
grant insert on public.contact_messages to anon, authenticated;
grant select, update, delete on public.contact_messages to authenticated;
grant select, insert, update, delete on public.profiles, public.categories, public.projects,
  public.project_assets, public.project_access, public.publications, public.resources,
  public.site_settings to authenticated;
grant select on public.audit_events to authenticated;

insert into public.profiles (id, full_name, role, social_links)
values (
  '00000000-0000-0000-0000-000000000001',
  'José Antonio Tomás Naranjo',
  '3D Artist & Rigger',
  '{
    "instagram":"https://www.instagram.com/jatomart/",
    "linkedin":"https://es.linkedin.com/in/jatomart",
    "youtube":"https://www.youtube.com/@jatomart",
    "artstation":"https://jatomart.artstation.com/",
    "threads":"https://www.threads.com/@jatomart"
  }'::jsonb
)
on conflict (id) do nothing;

insert into public.categories (name, slug, content_type, sort_order) values
  ('Rigging', 'rigging', 'project', 1),
  ('Modelado 3D', 'modelado-3d', 'project', 2),
  ('General', 'general', 'publication', 1),
  ('Enlaces', 'enlaces', 'resource', 1),
  ('Tutoriales y descargas', 'tutoriales-descargas', 'resource', 2),
  ('Descargas', 'descargas', 'resource', 3)
on conflict (content_type, slug) do nothing;

insert into public.site_settings (singleton) values (true)
on conflict (singleton) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('portfolio-private', 'portfolio-private', false, 26214400,
   array['image/jpeg','image/png','image/webp','image/avif','video/mp4','video/webm','application/pdf','application/zip','application/x-zip-compressed'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "admin storage upload" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'portfolio-private'
    and public.is_portfolio_admin()
  );
create policy "admin storage read" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'portfolio-private'
    and public.is_portfolio_admin()
  );
create policy "admin storage update" on storage.objects
  for update to authenticated
  using (bucket_id = 'portfolio-private' and public.is_portfolio_admin())
  with check (bucket_id = 'portfolio-private' and public.is_portfolio_admin());
create policy "admin storage delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'portfolio-private' and public.is_portfolio_admin());
