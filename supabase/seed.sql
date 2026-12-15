-- Local demo content for layout review.
-- Every entry is clearly marked as a placeholder. Replace it from /admin before publishing.
-- Demo protected project password: jatomart-demo-2026
-- This file only runs against the local Supabase stack (`npm run db:reset`).

begin;

update public.categories set name = '3D Modeling' where slug = 'modelado-3d';
update public.categories set name = 'Links' where slug = 'enlaces';
update public.categories set name = 'Tutorials & downloads' where slug = 'tutoriales-descargas';
update public.categories set name = 'Downloads' where slug = 'descargas';

update public.profiles set
  full_name = 'José Antonio Tomás Naranjo',
  role = '3D Artist & Rigger',
  bio = '3D artist focused on character modeling and rigging. This is placeholder copy for layout review — replace it from the admin panel with the real professional bio.',
  journey = 'This is placeholder copy for the career path section. Replace it with verified experience, training and milestones.',
  specialties = array['Character rigging','3D modeling','Real-time optimization','Animation-ready setups'],
  tools = array['Maya','Blender','ZBrush','Substance 3D Painter','Unreal Engine'],
  avatar_alt = 'Portrait of José Antonio Tomás Naranjo'
where id = '00000000-0000-0000-0000-000000000001';

update public.site_settings set
  site_title = 'JATOMART — 3D Artist & Rigger',
  site_description = 'Portfolio of José Antonio Tomás Naranjo (JATOMART), 3D Artist & Rigger. Character work, rigging, resources and contact.'
where singleton = true;

update public.site_settings set
  privacy_policy_text = $p$PLACEHOLDER — REPLACE BEFORE PUBLISHING

This local demo stores the name, email, subject and message you submit through the contact form in the site database. If SMTP is configured, a notification is also emailed to the site owner. The data is used only to answer your inquiry. It is not sold or shared for marketing.

The local demo database keeps messages until the owner deletes them. External links lead to third-party platforms with their own privacy policies.

This text is a layout placeholder, not legal advice. Replace it with a policy reviewed for the final deployment.$p$,
  legal_notice_text = $l$PLACEHOLDER — REPLACE BEFORE PUBLISHING

This is the personal portfolio of José Antonio Tomás Naranjo (JATOMART). Unless stated otherwise, project images, text and other portfolio material belong to their respective authors and may not be reused without permission.

External links lead to third-party platforms with their own terms and conditions. Demo entries are marked as placeholders and do not represent confirmed client work.

This text is a layout placeholder, not legal advice. Replace it with a notice reviewed for the final deployment.$l$
where singleton = true;

insert into public.projects (title, slug, excerpt, body, category_id, status, visibility, featured, sort_order, tools, published_at, meta_description)
select 'Character Rig Study', 'character-rig-study',
  'Demo project card for layout review. Replace with a real rigging project.',
  $b$Demo case study for layout review. Replace this text with the real project notes before publishing.

Overview
Placeholder overview for a character rig study: the brief, the character, the intended range of motion and the production context. Use this space for confirmed details only.

Process
Placeholder process notes covering blockout, joint placement, skinning passes, control design and deformation tests. This section exists to show how a longer case study reads on the page.

Result
Placeholder result notes describing the delivered rig, the tests it passed and what would change in a future revision.

Credits
Demo credits line. Replace with real team, client and software information.$b$,
  c.id, 'published', 'public', true, 10, array['Maya','Rigging','Skinning'], now() - interval '11 days',
  'Demo character rigging case study by JATOMART. Placeholder copy for layout review.'
from public.categories c where c.slug = 'rigging'
on conflict (slug) do update set
  title = excluded.title, excerpt = excluded.excerpt, body = excluded.body, category_id = excluded.category_id,
  status = excluded.status, visibility = excluded.visibility, sort_order = excluded.sort_order,
  tools = excluded.tools, meta_description = excluded.meta_description;

insert into public.projects (title, slug, excerpt, body, category_id, status, visibility, featured, sort_order, tools, published_at, meta_description)
select 'Game-Ready Prop Model', 'game-ready-prop-model',
  'Demo project for the 3D modeling category. Replace with a real case study.',
  $b$Demo case study for layout review. Replace this text with the real project notes before publishing.

Overview
Placeholder overview for a game-ready prop: silhouette, scale, intended game use and the visual target. Add verified production details here.

Process
Placeholder process notes: blockout, high-poly pass, retopology, UV layout, baking, texturing and in-engine checks.

Result
Placeholder result notes: final asset specifications, texture sets and the checks completed before delivery.

Credits
Demo credits line. Replace with real team, client and software information.$b$,
  c.id, 'published', 'public', false, 10, array['Blender','Substance 3D Painter'], now() - interval '16 days',
  'Demo game-ready prop case study by JATOMART. Placeholder copy for layout review.'
from public.categories c where c.slug = 'modelado-3d'
on conflict (slug) do update set
  title = excluded.title, excerpt = excluded.excerpt, body = excluded.body, category_id = excluded.category_id,
  status = excluded.status, visibility = excluded.visibility, sort_order = excluded.sort_order,
  tools = excluded.tools, meta_description = excluded.meta_description;

insert into public.projects (title, slug, excerpt, body, category_id, status, visibility, featured, sort_order, tools, published_at, meta_description)
select 'Stylized Creature Rig', 'stylized-creature-rig',
  'Demo project for the rigging grid. Replace with real project information.',
  $b$Demo case study for layout review. Replace this text with the real project notes before publishing.

Overview
Placeholder overview for a stylized creature rig: body plan, proportions, animation needs and the style reference used for review.

Process
Placeholder process notes covering skeleton layout, facial setup, skinning, corrective shapes and a simple animation test.

Result
Placeholder result notes describing the control set, deformation quality and the next polish pass.

Credits
Demo credits line. Replace with real team, client and software information.$b$,
  c.id, 'published', 'public', false, 20, array['Maya','Rigging'], now() - interval '21 days',
  'Demo stylized creature rigging case study by JATOMART. Placeholder copy for layout review.'
from public.categories c where c.slug = 'rigging'
on conflict (slug) do update set
  title = excluded.title, excerpt = excluded.excerpt, body = excluded.body, category_id = excluded.category_id,
  status = excluded.status, visibility = excluded.visibility, sort_order = excluded.sort_order,
  tools = excluded.tools, meta_description = excluded.meta_description;

insert into public.projects (title, slug, excerpt, body, category_id, status, visibility, featured, sort_order, tools, published_at, meta_description)
select 'Character Sculpt Study', 'character-sculpt-study',
  'Demo project card to review typography and spacing in the portfolio grid.',
  $b$Demo case study for layout review. Replace this text with the real project notes before publishing.

Overview
Placeholder overview for a character sculpt study: the anatomical focus, the reference plan and the level of finish targeted for the exercise.

Process
Placeholder process notes: primary forms, secondary forms, detail passes and presentation lighting.

Result
Placeholder result notes: what the study demonstrates and which areas would receive more attention in a final asset.

Credits
Demo credits line. Replace with real team, client and software information.$b$,
  c.id, 'published', 'public', false, 20, array['ZBrush','Blender'], now() - interval '31 days',
  'Demo character sculpt study by JATOMART. Placeholder copy for layout review.'
from public.categories c where c.slug = 'modelado-3d'
on conflict (slug) do update set
  title = excluded.title, excerpt = excluded.excerpt, body = excluded.body, category_id = excluded.category_id,
  status = excluded.status, visibility = excluded.visibility, sort_order = excluded.sort_order,
  tools = excluded.tools, meta_description = excluded.meta_description;

insert into public.projects (title, slug, excerpt, body, category_id, status, visibility, featured, sort_order, tools, published_at, meta_description)
select 'Hands Rig Study', 'hands-rig-study',
  'Demo project for the rigging grid. Replace with a real hand rig case study.',
  $b$Demo case study for layout review. Replace this text with the real project notes before publishing.

Overview
Placeholder overview for a hand rig: finger articulation, wrist deformation and the props the rig is expected to hold.

Process
Placeholder process notes: joint placement, control layout, skinning tests and pose library checks.

Result
Placeholder result notes: the final control set and the poses used to validate the deformation.

Credits
Demo credits line. Replace with real team, client and software information.$b$,
  c.id, 'published', 'public', false, 30, array['Maya','Rigging','Skinning'], now() - interval '7 days',
  'Demo hand rigging case study by JATOMART. Placeholder copy for layout review.'
from public.categories c where c.slug = 'rigging'
on conflict (slug) do update set
  title = excluded.title, excerpt = excluded.excerpt, body = excluded.body, category_id = excluded.category_id,
  status = excluded.status, visibility = excluded.visibility, sort_order = excluded.sort_order,
  tools = excluded.tools, meta_description = excluded.meta_description;

insert into public.projects (title, slug, excerpt, body, category_id, status, visibility, featured, sort_order, tools, published_at, meta_description)
select 'Modular Prop Set', 'modular-prop-set',
  'Demo project for the 3D modeling grid. Replace with a real prop set breakdown.',
  $b$Demo case study for layout review. Replace this text with the real project notes before publishing.

Overview
Placeholder overview for a modular prop set: the shared kit, the variations and how the pieces are meant to combine.

Process
Placeholder process notes: module planning, modeling, UV strategy, material reuse and texture budgets.

Result
Placeholder result notes: the number of modules, the final texture sets and the checks completed in engine.

Credits
Demo credits line. Replace with real team, client and software information.$b$,
  c.id, 'published', 'public', false, 40, array['Blender','Substance 3D Painter'], now() - interval '3 days',
  'Demo modular prop set case study by JATOMART. Placeholder copy for layout review.'
from public.categories c where c.slug = 'modelado-3d'
on conflict (slug) do update set
  title = excluded.title, excerpt = excluded.excerpt, body = excluded.body, category_id = excluded.category_id,
  status = excluded.status, visibility = excluded.visibility, sort_order = excluded.sort_order,
  tools = excluded.tools, meta_description = excluded.meta_description;

insert into public.projects (title, slug, excerpt, body, category_id, status, visibility, featured, sort_order, tools, published_at, meta_description)
select 'Client Rig Preview', 'client-rig-preview',
  'Demo protected project for reviewing the client access flow. Replace with a real client piece.',
  $b$Demo protected case study for layout review. Replace this text with the real client-safe project notes before sharing.

Overview
Placeholder overview for a protected client presentation: the brief, the production stage and what the client approved to share.

Process
Placeholder process notes for a working session, a review round or a delivery milestone.

Access note
This is demo content. The demo password is jatomart-demo-2026 so the access flow can be tested locally. Never use demo credentials for real client material.$b$,
  c.id, 'published', 'protected', false, 50, array['Maya','Rigging'], now() - interval '1 day',
  'Demo protected client rig preview by JATOMART.'
from public.categories c where c.slug = 'rigging'
on conflict (slug) do update set
  title = excluded.title, excerpt = excluded.excerpt, body = excluded.body, category_id = excluded.category_id,
  status = excluded.status, visibility = excluded.visibility, sort_order = excluded.sort_order,
  tools = excluded.tools, meta_description = excluded.meta_description, access_version = 1;

insert into public.project_access (project_id, password_hash)
select id, '$scrypt$WHtra41Zy6boKffEiDVjtw$CtIeGCYgqlnKg69Cgf7S3jkHehuZlL9TGH4XMyQz-N0mbRXobdsaWIPbBVcnP2pnAgDrtMj7aPU0KDL_djT8hg'
from public.projects where slug = 'client-rig-preview'
on conflict (project_id) do update set password_hash = excluded.password_hash;

-- Real public posts from the JATOMART ArtStation and YouTube profiles.
-- Cover images come from supabase/seed-assets/social and are uploaded by `npm run db:demo-covers`.
delete from public.publications where title in ('ArtStation Portfolio','YouTube Channel','Instagram Posts','Threads — Work in Progress');

insert into public.publications (title, description, platform, platform_label, presentation, source_url, video_url, status, featured, published_at, category_id)
select 'Venomized Gengar', 'Character artwork published on the JATOMART ArtStation profile.', 'artstation', '', 'card', 'https://www.artstation.com/artwork/OvgKqv', null, 'published', true, now() - interval '11 days', c.id
from public.categories c where c.slug = 'general'
and not exists (select 1 from public.publications where title = 'Venomized Gengar');

insert into public.publications (title, description, platform, platform_label, presentation, source_url, video_url, status, featured, published_at, category_id)
select 'CLONE WARS Maul 3D Artwork', 'VFX-ready 3D artwork published on the JATOMART ArtStation profile.', 'artstation', '', 'card', 'https://www.artstation.com/artwork/m8oqQE', null, 'published', true, now() - interval '12 days', c.id
from public.categories c where c.slug = 'general'
and not exists (select 1 from public.publications where title = 'CLONE WARS Maul 3D Artwork');

insert into public.publications (title, description, platform, platform_label, presentation, source_url, video_url, status, featured, published_at, category_id)
select 'Lizard- 3D Animation', '3D walking-cycle animation made in Blender with a procedural environment, shown in several shading styles.', 'artstation', '', 'card', 'https://www.artstation.com/artwork/vJNNw3', null, 'published', false, now() - interval '13 days', c.id
from public.categories c where c.slug = 'general'
and not exists (select 1 from public.publications where title = 'Lizard- 3D Animation');

insert into public.publications (title, description, platform, platform_label, presentation, source_url, video_url, status, featured, published_at, category_id)
select 'Almu la Almohada RIG - El juego de tus sueños', 'Rig presentation video from the JATOMART YouTube channel.', 'youtube', '', 'video', 'https://www.youtube.com/watch?v=0OwqQvHYysw', 'https://www.youtube.com/watch?v=0OwqQvHYysw', 'published', true, now() - interval '4 days', c.id
from public.categories c where c.slug = 'general'
and not exists (select 1 from public.publications where title = 'Almu la Almohada RIG - El juego de tus sueños');

insert into public.publications (title, description, platform, platform_label, presentation, source_url, video_url, status, featured, published_at, category_id)
select '3D Cráneo x Bejo Fan Animation WIP', 'Work-in-progress 3D animation shared on the JATOMART YouTube channel.', 'youtube', '', 'video', 'https://www.youtube.com/watch?v=fLd2YcbFvsY', 'https://www.youtube.com/watch?v=fLd2YcbFvsY', 'published', false, now() - interval '5 days', c.id
from public.categories c where c.slug = 'general'
and not exists (select 1 from public.publications where title = '3D Cráneo x Bejo Fan Animation WIP');

insert into public.publications (title, description, platform, platform_label, presentation, source_url, video_url, status, featured, published_at, category_id)
select 'RIGGING para PRINCIPIANTES - BLENDER 4.1.1 - RTVE Instituto', 'Beginner rigging tutorial in Blender 4.1.1, produced with RTVE Instituto.', 'youtube', '', 'video', 'https://www.youtube.com/watch?v=yFVEL9sOsgQ', 'https://www.youtube.com/watch?v=yFVEL9sOsgQ', 'published', false, now() - interval '6 days', c.id
from public.categories c where c.slug = 'general'
and not exists (select 1 from public.publications where title = 'RIGGING para PRINCIPIANTES - BLENDER 4.1.1 - RTVE Instituto');

insert into public.resources (title, description, resource_type, category_id, external_url, status)
select 'ArtStation — Full Portfolio', 'Demo resource entry pointing to the real JATOMART ArtStation profile. Replace with a curated collection or breakdown when ready.', 'link', c.id, 'https://jatomart.artstation.com/', 'published'
from public.categories c where c.slug = 'enlaces'
and not exists (select 1 from public.resources where title = 'ArtStation — Full Portfolio');

insert into public.resources (title, description, resource_type, category_id, external_url, status)
select 'YouTube — JATOMART Channel', 'Demo resource entry pointing to the real JATOMART YouTube channel. Replace with a specific tutorial when ready.', 'link', c.id, 'https://www.youtube.com/@jatomart', 'published'
from public.categories c where c.slug = 'enlaces'
and not exists (select 1 from public.resources where title = 'YouTube — JATOMART Channel');

insert into public.resources (title, description, resource_type, category_id, external_url, status)
select 'LinkedIn — Professional Profile', 'Demo resource entry pointing to the real JATOMART LinkedIn profile. Replace with a specific article when ready.', 'link', c.id, 'https://es.linkedin.com/in/jatomart', 'published'
from public.categories c where c.slug = 'enlaces'
and not exists (select 1 from public.resources where title = 'LinkedIn — Professional Profile');

insert into public.resources (title, description, resource_type, category_id, external_url, status)
select 'Rigging Demo Reel / Process (YouTube)', 'Demo resource entry pointing to a real JATOMART YouTube video. Replace with a curated tutorial or download when ready.', 'link', c.id, 'https://www.youtube.com/watch?v=0OwqQvHYysw', 'published'
from public.categories c where c.slug = 'tutoriales-descargas'
and not exists (select 1 from public.resources where title = 'Rigging Demo Reel / Process (YouTube)');

insert into public.resources (title, description, resource_type, category_id, external_url, status)
select 'ArtStation — Portfolio Archive', 'Demo resource entry pointing to the real JATOMART ArtStation profile. Replace with a curated collection or breakdown when ready.', 'link', c.id, 'https://jatomart.artstation.com/', 'published'
from public.categories c where c.slug = 'enlaces'
and not exists (select 1 from public.resources where title = 'ArtStation — Portfolio Archive');

insert into public.resources (title, description, resource_type, category_id, external_url, status)
select 'Instagram — Behind the Scenes', 'Demo resource entry pointing to the real JATOMART Instagram profile. Replace with a specific post or highlight when ready.', 'link', c.id, 'https://www.instagram.com/jatomart/', 'published'
from public.categories c where c.slug = 'enlaces'
and not exists (select 1 from public.resources where title = 'Instagram — Behind the Scenes');

-- Sample download. Stays a draft until `npm run db:demo-assets` uploads its PDF to private storage.
insert into public.resources (title, description, resource_type, category_id, status)
select 'Test download — sample PDF', 'Demo PDF for testing the download flow. It contains no project data. Replace it from the admin panel with a real tutorial, preset or asset pack.', 'download', c.id, 'draft'
from public.categories c where c.slug = 'descargas'
and not exists (select 1 from public.resources where title = 'Test download — sample PDF');

commit;
