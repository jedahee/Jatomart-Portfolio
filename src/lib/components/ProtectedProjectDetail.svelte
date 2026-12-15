<script lang="ts">
	import ProjectGallery from '#lib/components/ProjectGallery.svelte';
	import ToolList from '#lib/components/ToolList.svelte';

	type ProtectedProject = {
		title: string;
		excerpt: string | null;
		tools: string[] | null;
		video_url: string | null;
		external_url: string | null;
		cover_alt: string | null;
	};
	type GalleryImage = { signedUrl: string | null; fullUrl?: string | null; downloadUrl?: string | null; alt_text: string; caption?: string | null };

	let {
		project,
		coverUrl = null,
		bodyHtml = '',
		gallery = [],
		showBack = true,
		backHref = '/',
		backLabel = 'Public portfolio'
	}: {
		project: ProtectedProject;
		coverUrl?: string | null;
		bodyHtml?: string;
		gallery?: GalleryImage[];
		showBack?: boolean;
		backHref?: string;
		backLabel?: string;
	} = $props();
</script>

<header class="protected-header"><a href="/">JATOMART <span class="token-sep" aria-hidden="true"></span> PRIVATE SPACE</a><span>CLIENT ACCESS</span></header>
<main class="protected-content">
	{#if showBack}<a class="back" href={backHref}><img src="/icons/arrow-left.svg" alt="" width="18" height="18" /> {backLabel}</a>{/if}
	<div class="project-label"><span class="label-square" aria-hidden="true"></span><span>{project.excerpt ? 'Protected project' : 'Private presentation'}</span></div>
	<h1 class="display">{project.title}</h1>
	{#if project.excerpt}<p class="excerpt">{project.excerpt}</p>{/if}
	{#if coverUrl}<figure class="cover"><img src={coverUrl} alt={project.cover_alt || project.title} width="1600" height="1000" /></figure>{/if}
	<div class="details">
		<article>
			{#if bodyHtml}<div class="body rich">{@html bodyHtml}</div>{/if}
			{#if gallery.length}<ProjectGallery images={gallery} animated={false} />{/if}
			{#if project.video_url}<p class="external"><a href={project.video_url} target="_blank" rel="noopener noreferrer">Open video <img class="icon-inline" src="/icons/arrow-up-right.svg" alt="" width="18" height="18" /></a></p>{/if}
		</article>
		<aside>
			{#if project.tools?.length}<div class="aside-block"><span class="label">TOOLS</span><ToolList tools={project.tools} /></div>{/if}
			{#if project.external_url}<a class="button" href={project.external_url} target="_blank" rel="noopener noreferrer">View external link <img class="icon-inline" src="/icons/arrow-up-right.svg" alt="" width="18" height="18" /></a>{/if}
			<p class="expiry">Access stays active on this device for 24 hours. File URLs expire after 5 minutes.</p>
		</aside>
	</div>
</main>

<style>
	.protected-header { display: flex; min-height: 4.5rem; align-items: center; justify-content: space-between; padding: 0 var(--gutter); border-bottom: 1px solid rgba(255,255,255,.2); background: #090909; }
	.protected-header a { display:inline-flex; min-height:2.75rem; align-items:center; color:#fff; font-size: .96rem; font-weight: 700; letter-spacing: .12em; text-decoration: none; }
	.protected-header a span { color: var(--red); }
	.protected-header > span { color: #cfcdc7; font-size: 1rem; letter-spacing: .14em; }
	.protected-content { max-width: 1280px; margin: auto; padding: 2rem var(--gutter) 7rem; }
	.back { display: inline-flex; align-items:center; gap:.7rem; min-height:2.75rem; margin-bottom: 3rem; color: #eceae5; font-size: 1rem; font-weight:600; text-decoration: none; }
	.back img,.icon-inline{filter:brightness(0) invert(1)}
	.project-label { display:inline-flex; align-items:center; gap:.8rem; color: #ff9a90; font-size: 1rem; font-weight: 700; letter-spacing: .15em; text-transform: uppercase; }
	.label-square { width:.8rem; height:.8rem; background: var(--red); flex:0 0 auto; }
	.label { color: #ff9a90; font-size: .94rem; font-weight: 700; letter-spacing: .15em; text-transform: uppercase; }
	h1 { margin: 1rem 0 0; font-size: clamp(4rem,10vw,8.5rem); line-height: .8; }
	.excerpt { max-width: 46rem; margin: 1.2rem 0 2.2rem; color: #e3e1dc; font-size: 1.08rem; line-height: 1.8; }
	.cover { margin: 2rem 0 3rem; }
	.cover img { display: block; width: 100%; max-height: 72vh; object-fit: cover; background: #222; }
	.details { display: grid; grid-template-columns: minmax(0,1fr) 17rem; gap: 4rem; }
	.body { color: #dedcd7; font-size: 1.06rem; line-height: 1.9; }
	.expiry { color: #cfcdc7; font-size: .96rem; line-height: 1.7; }
	.details aside { display: flex; flex-direction: column; align-items: start; gap: 1.2rem; }
	.details aside p { color: #dedcd7; font-size: 1rem; line-height: 1.75; }
	.aside-block { width:100%; padding-top: .9rem; border-top:1px solid rgba(255,255,255,.24); }
	.aside-block > :global(ul) { margin:.55rem 0 0; }
	.button { display: inline-flex; min-height: 3.2rem; align-items: center; gap:.6rem; padding: .8rem 1rem; border: 1px solid white; color: white; font-size: .96rem; font-weight:700; text-decoration: none; }
	.external a { display:inline-flex; align-items:center; gap:.55rem; color: white; font-weight:700; }
	@media (max-width: 700px) { .details { grid-template-columns: minmax(0,1fr); gap: 1.5rem; } .protected-header > span { display: none; } }
</style>
