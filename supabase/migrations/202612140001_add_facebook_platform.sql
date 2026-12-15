alter table public.publications drop constraint if exists publications_platform_check;
alter table public.publications add constraint publications_platform_check
  check (platform in ('instagram', 'facebook', 'artstation', 'youtube', 'threads', 'other'));
