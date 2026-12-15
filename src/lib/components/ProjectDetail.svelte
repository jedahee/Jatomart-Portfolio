<script lang="ts">
	import type { Snippet } from 'svelte';
	import { reveal } from '#lib/actions/reveal';
	import ProjectGallery from '#lib/components/ProjectGallery.svelte';
	import ToolList from '#lib/components/ToolList.svelte';

	type DetailProject = {
		title: string;
		excerpt: string | null;
		tools: string[] | null;
		video_url: string | null;
		external_url: string | null;
		published_at: string | null;
		cover_alt: string | null;
		category: { name: string } | null;
	};
	type GalleryImage = { signedUrl: string | null; fullUrl?: string | null; downloadUrl?: string | null; alt_text: string; caption?: string | null };

	let {
		project,
		coverUrl = null,
		bodyHtml = '',
		gallery = [],
		animated = true,
		showBack = true,
		backHref = '/portfolio',
		backLabel = 'Full portfolio',
		children
	}: {
		project: DetailProject;
		coverUrl?: string | null;
		bodyHtml?: string;
		gallery?: GalleryImage[];
		animated?: boolean;
		showBack?: boolean;
		backHref?: string;
		backLabel?: string;
		children?: Snippet;
	} = $props();

	const publishedLabel = $derived(
		project.published_at ? new Intl.DateTimeFormat('en-GB', { dateStyle: 'long' }).format(new Date(project.published_at)) : ''
	);

	// Scroll reveal only runs on the public site; previews inside the admin stay static.
	function motion(node: HTMLElement, mode: 'fade' | 'clip' = 'fade') {
		if (animated) return reveal(node, mode);
		return undefined;
	}
</script>

<header class="project-top">
	<div class="project-top-media" aria-hidden="true">
		<img src="/images/linkedin-banner.jpg" alt="" width="1400" height="349" loading="eager" decoding="async" />
	</div>
	{#if showBack}<a class="back" href={backHref}><img src="/icons/arrow-left.svg" alt="" width="18" height="18" /> {backLabel}</a>{/if}
	<div class="section-wrap project-top-inner">
		<div class="project-label"><span class="label-square" aria-hidden="true"></span><span>{project.category?.name ?? '3D project'}</span></div>
		<h1 class="display">{project.title}</h1>
		{#if project.excerpt}<p>{project.excerpt}</p>{/if}
	</div>
</header>

<main class="section-wrap project-content">
	{#if coverUrl}
		<figure class="cover" use:motion={'clip'}><img src={coverUrl} alt={project.cover_alt || project.title} width="1600" height="1000" fetchpriority="high" /></figure>
	{/if}
	<div class="project-details">
		<article>
			{#if bodyHtml}<div class="body rich" use:motion>{@html bodyHtml}</div>{/if}
			{#if gallery.length}<ProjectGallery images={gallery} {animated} />{/if}
			{#if project.video_url}
				<div class="video-link"><div class="project-label"><span class="label-square" aria-hidden="true"></span><span>Video</span></div><p>The video never autoplays. Open it on the original platform when you choose to.</p><a href={project.video_url} target="_blank" rel="noopener noreferrer">Open video <img class="icon-inline" src="/icons/arrow-up-right.svg" alt="" width="18" height="18" /></a></div>
			{/if}
		</article>
		<aside use:motion>
			{#if project.tools?.length}<div><span class="label">TOOLS</span><ToolList tools={project.tools} /></div>{/if}
			{#if publishedLabel}<div><span class="label">PUBLISHED</span><p>{publishedLabel}</p></div>{/if}
			{#if project.external_url}<a class="button" href={project.external_url} target="_blank" rel="noopener noreferrer">View external work <img class="icon-inline" src="/icons/arrow-up-right.svg" alt="" width="18" height="18" /></a>{/if}
		</aside>
	</div>
	{@render children?.()}
</main>

<style>
	.project-top { position: relative; display: flex; min-height: 26rem; align-items: end; padding: 6.5rem 0 3.5rem; overflow: hidden; border-bottom: 1px solid rgba(255,255,255,.12); background: #10100f; }
	.project-top-media { position: absolute; inset: 0; }
	.project-top-media img { width: 100%; height: 100%; object-fit: cover; object-position: center 35%; filter: grayscale(1) brightness(.4) contrast(1.1); }
	.project-top::after { position: absolute; inset: 0; background: linear-gradient(90deg, rgba(10,10,9,.92), rgba(10,10,9,.55) 55%, rgba(10,10,9,.8)); content: ''; }
	.project-top-inner { position: relative; z-index: 1; }
	.back { position: absolute; z-index: 2; top: 1.6rem; left: var(--gutter); display:inline-flex; align-items:center; gap:.7rem; color: #eceae5; font-size: 1rem; font-weight:600; text-decoration: none; }
	.back img,.icon-inline{filter:brightness(0) invert(1)}
	.project-label { display:inline-flex; align-items:center; gap:.8rem; color: #ff9a90; font-size: 1rem; font-weight: 700; letter-spacing: .15em; text-transform: uppercase; }
	.label-square { width:.8rem; height:.8rem; background: var(--red); flex: 0 0 auto; }
	.label { color: #ff9a90; font-size: .94rem; font-weight: 700; letter-spacing: .15em; text-transform: uppercase; }
	h1 { max-width: 1100px; margin: 1rem 0 0; font-size: clamp(4rem,11vw,9.5rem); line-height: .8; }
	.project-top p { max-width: 44rem; margin: 1.1rem 0 0; color: #eceae5; font-size: 1.08rem; line-height: 1.75; }
	.project-content { padding-block: 1.6rem 7rem; }
	.cover { margin: 0 0 1.1rem; background: #1c1c1a; }
	.cover img { display: block; width: 100%; max-height: 75vh; object-fit: cover; }
	.project-details { display: grid; grid-template-columns: minmax(0,1fr) 17rem; gap: clamp(2rem,7vw,7rem); }
	.body { max-width: 52rem; margin: 0; color: #dedcd7; font-size: 1.06rem; line-height: 1.9; }
	.project-details aside { display: flex; flex-direction: column; gap: .75rem; align-items: flex-start; align-content: start; }
	.project-details aside div { width: 100%; padding-top: .35rem; border-top: 1px solid rgba(255,255,255,.24); display: flex; flex-direction: column; gap: .4rem; }
	.project-details aside .label { display: block; line-height: 1; }
	.project-details aside p { margin: 0; color: #e3e1dc; font-size: 1rem; line-height: 1.25; }
	.button { display: inline-flex; min-height: 3.2rem; align-items: center; gap:.6rem; padding: .8rem 1rem; border: 1px solid var(--paper); font-size: .96rem; font-weight: 700; letter-spacing: .08em; text-decoration: none; text-transform: uppercase; }
	.video-link { margin-top: 2.5rem; padding: 1.3rem; border: 1px solid rgba(255,255,255,.24); background: #151514; }
	.video-link p { color: #dddbd5; font-size: 1rem; line-height:1.7; }
	.video-link a { display:inline-flex; align-items:center; gap:.55rem; color: white; font-size: .96rem; font-weight:700; }
	@media (max-width: 750px) { .project-details { grid-template-columns: minmax(0,1fr); } .project-details aside { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 1rem 1.4rem; } }
	@media (max-width: 520px) { .project-details aside { grid-template-columns: 1fr; gap: .9rem; } }
</style>
