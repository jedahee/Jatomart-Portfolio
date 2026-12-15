-- Align the default category names with the English public site.
-- Existing local databases already ran the initial migration, so the updates live here.

update public.categories set name = '3D Modeling' where slug = 'modelado-3d';
update public.categories set name = 'Links' where slug = 'enlaces';
update public.categories set name = 'Tutorials & downloads' where slug = 'tutoriales-descargas';
update public.categories set name = 'Downloads' where slug = 'descargas';
