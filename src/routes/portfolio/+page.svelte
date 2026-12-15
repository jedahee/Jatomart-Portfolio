<script lang="ts">
	import { reveal } from '#lib/actions/reveal';
	import ProjectCard from '#lib/components/ProjectCard.svelte';
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();

	const canonical = $derived(
		`${data.siteUrl}/portfolio${data.category ? `?categoria=${data.category}` : ''}${data.page > 1 ? `${data.category ? '&' : '?'}pagina=${data.page}` : ''}`
	);
	const jsonLd = $derived(
		JSON.stringify({
			'@context': 'https://schema.org',
			'@type': 'CollectionPage',
			name: data.category ? `Portfolio — ${data.category}` : 'Portfolio — JATOMART',
			url: canonical,
			inLanguage: 'en',
			isPartOf: { '@type': 'WebSite', name: 'JATOMART', url: `${data.siteUrl}/` },
			mainEntity: {
				'@type': 'ItemList',
				numberOfItems: data.projects.length,
				itemListElement: data.projects.map((project, index) => ({
					'@type': 'ListItem',
					position: index + 1,
					name: project.title,
					url: `${data.siteUrl}/proyecto/${project.slug}`
				}))
			}
		}).replace(/</g, '\\u003c')
	);

	function pageHref(page: number) {
		const params = new URLSearchParams();
		if (data.category) params.set('categoria', data.category);
		params.set('pagina', String(page));
		return `/portfolio?${params}`;
	}
</script>

<svelte:head>
	<title>Portfolio — JATOMART</title>
	<meta name="description" content="3D rigging and modeling projects by José Antonio Tomás Naranjo (JATOMART)." />
	<link rel="canonical" href={canonical} />
	<meta name="robots" content="index,follow,max-image-preview:large" />
	<meta property="og:type" content="website" /><meta property="og:title" content="Portfolio — JATOMART" /><meta property="og:description" content="3D rigging and modeling projects by José Antonio Tomás Naranjo (JATOMART)." /><meta property="og:url" content={canonical} /><meta property="og:image" content={`${data.siteUrl}/images/identity-hero.webp`} />
	<meta name="twitter:card" content="summary_large_image" /><meta name="twitter:title" content="Portfolio — JATOMART" /><meta name="twitter:description" content="3D rigging and modeling projects by José Antonio Tomás Naranjo (JATOMART)." /><meta name="twitter:image" content={`${data.siteUrl}/images/identity-hero.webp`} />
	{@html `<script type="application/ld+json">${jsonLd}</script>`}
</svelte:head>

<header class="listing-header">
	<div class="header-media" aria-hidden="true"><img src="/images/linkedin-banner.jpg" alt="" width="1400" height="349" /></div>
	<a href="/" class="back"><img src="/icons/arrow-left.svg" alt="" width="18" height="18" /> Home</a>
	<div class="section-wrap header-inner">
		<div class="section-label"><span class="label-index display">02</span><span class="label-square" aria-hidden="true"></span><span class="label-text">Selected work</span></div>
		<h1 class="display">Portfolio<br /><span>Index</span></h1>
		<p>Published 3D modeling and rigging work. Private and protected projects never appear in this listing.</p>
	</div>
</header>

<main class="section-wrap listing">
	<h2 class="sr-only">Published projects</h2>
	<nav class="filters" aria-label="Filter projects by category">
		<a class:active={!data.category} href="/portfolio">All</a>
		{#each data.categories as category}
			<a class:active={data.category === category.slug} href={`/portfolio?categoria=${category.slug}`}>{category.name}</a>
		{/each}
	</nav>
	{#if data.projects.length}
		<div class="project-grid reveal-group">
			{#each data.projects as project, index}<ProjectCard {project} {index} />{/each}
		</div>
		{#if data.totalPages > 1}
			<nav class="pagination" aria-label="Pagination" use:reveal>
				{#if data.page > 1}<a href={pageHref(data.page - 1)}><img src="/icons/arrow-left.svg" alt="" width="18" height="18" /> Previous</a>{/if}
				<span>Page {data.page} of {data.totalPages}</span>
				{#if data.page < data.totalPages}<a href={pageHref(data.page + 1)}>Next <img src="/icons/arrow-up-right.svg" alt="" width="18" height="18" class="icon-inline" /></a>{/if}
			</nav>
		{/if}
	{:else}
		<div class="empty"><span class="display">In progress</span><p>No public projects in this selection yet.</p><a class="inline-link" href="/">Back to home <img src="/icons/arrow-up-right.svg" alt="" width="18" height="18" class="icon-inline" /></a></div>
	{/if}
</main>

<style>
	.listing-header { position: relative; display: flex; min-height: 30rem; align-items: end; overflow: hidden; padding: 6.5rem 0 3.5rem; border-bottom: 1px solid rgba(255,255,255,.12); background:#10100f; }
	.header-media { position:absolute; inset:0; }
	.header-media img { width:100%; height:100%; object-fit:cover; object-position:center 30%; filter:grayscale(1) brightness(.4) contrast(1.1); }
	.listing-header::after { position:absolute; inset:0; background:linear-gradient(90deg, rgba(10,10,9,.94), rgba(10,10,9,.6) 55%, rgba(10,10,9,.82)); content:''; }
	.header-inner { position:relative; z-index:1; }
	.back { position: absolute; z-index:2; top: 1.6rem; left: var(--gutter); display:inline-flex; align-items:center; gap:.7rem; color: #eceae5; font-size: 1rem; font-weight:600; text-decoration: none; }
	.back img,.icon-inline { filter: brightness(0) invert(1); }
	.section-label { display:flex; align-items:center; gap:1rem; margin-bottom:1.4rem; }
	.label-index { color: var(--red); font-size: 2.2rem; line-height: .9; }
	.label-square { width:.85rem; height:.85rem; background: var(--red); flex:0 0 auto; }
	.label-text { color:#e8e6e0; font-size:.96rem; font-weight:700; letter-spacing:.16em; text-transform:uppercase; }
	h1 { margin: 0; font-size: clamp(4.4rem,12vw,9.5rem); line-height: .74; }
	h1 span { color: transparent; -webkit-text-stroke: 1.5px rgba(255,255,255,.75); }
	.listing-header p { max-width: 38rem; margin: 1.4rem 0 0; color: #e3e1dc; font-size: 1.06rem; line-height: 1.75; }
	.listing { min-height: 45vh; padding-block: 2.2rem 6rem; }
	.filters { display: flex; flex-wrap: wrap; gap: .7rem; margin-bottom: 2.4rem; }
	.filters a { padding: .8rem 1.05rem; border: 1px solid rgba(255,255,255,.24); color: #f0eeea; font-size: .94rem; font-weight:600; text-decoration: none; }
	.filters a.active, .filters a:hover { border-color: var(--red); background: var(--red); color: white; }
	.project-grid { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: clamp(1.4rem,2.4vw,2.2rem); }
	.pagination { display: flex; justify-content: center; align-items:center; gap: 1.4rem; margin-top: 3rem; color: #d7d5cf; font-size: 1rem; }
	.pagination a { display:inline-flex; align-items:center; gap:.55rem; color: white; font-weight:600; text-decoration: none; }
	.empty { padding: 5rem 1rem; text-align: center; }
	.empty .display { color: #deddd8; font-size: 4rem; }
	.empty p { color:#d7d5cf; font-size:1.05rem; }
	.inline-link { display:inline-flex; align-items:center; gap:.55rem; color:white; font-weight:700; text-decoration:none; }
	@media (max-width: 900px) { .project-grid { grid-template-columns: repeat(2,minmax(0,1fr)); } }
	@media (max-width: 640px) {
		.project-grid { grid-template-columns: 1fr; }
		.listing-header { min-height: auto; padding: 5.6rem 0 2.8rem; }
		h1 { font-size: clamp(3.6rem, 15vw, 5.2rem); }
		.listing-header p { margin-top: 1.1rem; font-size: 1rem; line-height: 1.65; }
		.pagination { flex-direction: column; }
		.filters a { min-height: 2.75rem; display: inline-flex; align-items: center; }
	}
</style>
