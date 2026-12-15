<script lang="ts">
	import ProjectCard from '#lib/components/ProjectCard.svelte';
	import ProjectDetail from '#lib/components/ProjectDetail.svelte';
	import { reveal } from '#lib/actions/reveal';
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
	const metaTitle = $derived(data.project.meta_title || `${data.project.title} — JATOMART`);
	const metaDescription = $derived(data.project.meta_description || data.project.excerpt || '3D work by José Antonio Tomás Naranjo (JATOMART).');
	const jsonLd = $derived(JSON.stringify({
		'@context': 'https://schema.org',
		'@type': 'CreativeWork',
		'@id': `${data.canonical}#project`,
		name: data.project.title,
		headline: data.project.title,
		description: metaDescription,
		url: data.canonical,
		mainEntityOfPage: data.canonical,
		inLanguage: 'en',
		creator: {
			'@type': 'Person',
			name: 'José Antonio Tomás Naranjo',
			alternateName: 'JATOMART',
			jobTitle: '3D Artist & Rigger',
			url: new URL('/', data.canonical).href
		},
		image: data.coverUrl ?? undefined,
		thumbnailUrl: data.coverUrl ?? undefined,
		datePublished: data.project.published_at ?? undefined,
		dateModified: data.project.updated_at ?? data.project.published_at ?? undefined,
		genre: data.project.category?.name ?? undefined,
		keywords: data.project.tools?.length ? data.project.tools.join(', ') : undefined,
		isPartOf: { '@type': 'WebSite', name: 'JATOMART', url: new URL('/', data.canonical).href }
	}).replace(/</g, '\\u003c'));
	const breadcrumb = $derived(JSON.stringify({
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: [
			{ '@type': 'ListItem', position: 1, name: 'Home', item: new URL('/', data.canonical).href },
			{ '@type': 'ListItem', position: 2, name: 'Portfolio', item: new URL('/portfolio', data.canonical).href },
			{ '@type': 'ListItem', position: 3, name: data.project.title, item: data.canonical }
		]
	}).replace(/</g, '\\u003c'));
</script>

<svelte:head>
	<title>{metaTitle}</title>
	<meta name="description" content={metaDescription} />
	<link rel="canonical" href={data.canonical} />
	<meta name="robots" content="index,follow,max-image-preview:large" />
	<meta property="og:type" content="article" />
	<meta property="og:title" content={metaTitle} />
	<meta property="og:description" content={metaDescription} />
	<meta property="og:url" content={data.canonical} />
	{#if data.coverUrl}<meta property="og:image" content={data.coverUrl} />{/if}
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={metaTitle} />
	<meta name="twitter:description" content={metaDescription} />
	{#if data.coverUrl}<meta name="twitter:image" content={data.coverUrl} />{/if}
	{@html `<script type="application/ld+json">${jsonLd}</script>`}
	{@html `<script type="application/ld+json">${breadcrumb}</script>`}
</svelte:head>

<ProjectDetail project={data.project} coverUrl={data.coverUrl} bodyHtml={data.bodyHtml} gallery={data.gallery}>
	{#if data.relatedProjects.length}
		<section class="related" use:reveal>
			<div class="project-label"><span class="label-square" aria-hidden="true"></span><span>Next study</span></div>
			<h2 class="display">Also in {data.project.category?.name}</h2>
			<div class="related-grid reveal-group">{#each data.relatedProjects as project,index}<ProjectCard {project} {index} />{/each}</div>
		</section>
	{/if}
</ProjectDetail>

<style>
	.project-label { display:inline-flex; align-items:center; gap:.8rem; color: #ff9a90; font-size: 1rem; font-weight: 700; letter-spacing: .15em; text-transform: uppercase; }
	.label-square { width:.8rem; height:.8rem; background: var(--red); flex: 0 0 auto; }
	.related { margin-top: 6rem; padding-top: 2.2rem; border-top: 1px solid rgba(255,255,255,.24); }
	.related h2 { margin: 1rem 0 1.6rem; font-size: clamp(2.4rem,5vw,3.6rem); }
	.related-grid { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 1rem; }
	@media (max-width: 750px) { .related { margin-top: 1.5rem; } }
	@media (max-width: 520px) { .related-grid { grid-template-columns: 1fr; } }
</style>
