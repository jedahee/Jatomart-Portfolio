<script lang="ts">
	import ResourceCard from '#lib/components/ResourceCard.svelte';
	let { data } = $props();

	function pageHref(page: number) {
		const params = new URLSearchParams();
		if (data.category) params.set('categoria', data.category);
		params.set('pagina', String(page));
		return `/recursos?${params}`;
	}
</script>
<svelte:head>
	<title>Resources — JATOMART</title>
	<meta name="description" content="Tutorials, downloads and useful links shared by JATOMART." />
	<link rel="canonical" href={`${data.siteUrl}/recursos${data.category ? `?categoria=${data.category}` : ''}${data.page > 1 ? `${data.category ? '&' : '?'}pagina=${data.page}` : ''}`} />
	<meta name="robots" content="index,follow,max-image-preview:large" />
	<meta property="og:type" content="website" />
	<meta property="og:title" content="Resources — JATOMART" />
	<meta property="og:description" content="Tutorials, downloads and useful links shared by JATOMART." />
	<meta property="og:url" content={`${data.siteUrl}/recursos`} />
	<meta property="og:image" content={`${data.siteUrl}/images/identity-hero.webp`} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content="Resources — JATOMART" />
	<meta name="twitter:description" content="Tutorials, downloads and useful links shared by JATOMART." />
	<meta name="twitter:image" content={`${data.siteUrl}/images/identity-hero.webp`} />
</svelte:head>
<header class="page-hero"><a class="back" href="/"><img src="/icons/arrow-left.svg" alt="" width="18" height="18" /> Home</a><div class="section-wrap"><div class="section-label"><span class="label-index display">04</span><span class="label-square" aria-hidden="true"></span><span class="label-text">Shared resources</span></div><h1 class="display">Resources</h1><p>Tutorials, useful links and downloads. Demo entries point to real JATOMART channels for now.</p></div></header>
<main class="section-wrap page-main">
	<h2 class="sr-only">Resources</h2>
	<div class="filters"><a class:active={!data.category} href="/recursos">All</a>{#each data.categories as category}<a class:active={data.category === category.slug} href={`/recursos?categoria=${category.slug}`}>{category.name}</a>{/each}</div>
	{#if data.resources.length}
		<div class="grid reveal-group">{#each data.resources as resource}<ResourceCard {resource} />{/each}</div>
		{#if data.totalPages > 1}<nav class="pagination" aria-label="Pagination">{#if data.page > 1}<a href={pageHref(data.page - 1)}><img src="/icons/arrow-left.svg" alt="" width="18" height="18" /> Previous</a>{:else}<span aria-hidden="true"></span>{/if}<span>Page {data.page} of {data.totalPages}</span>{#if data.page < data.totalPages}<a href={pageHref(data.page + 1)}>Next <img src="/icons/arrow-up-right.svg" alt="" width="18" height="18" /></a>{:else}<span aria-hidden="true"></span>{/if}</nav>{/if}
	{:else}
		<div class="empty"><p>No resources published in this category yet.</p></div>
	{/if}
</main>
<style>
	.page-main{padding-block:2.5rem 5rem}.filters{display:flex;flex-wrap:wrap;gap:.8rem;margin-bottom:2rem}.filters a{padding:.85rem 1.1rem;border:1px solid rgba(255,255,255,.24);color:#f0eeea;font-size:.96rem;font-weight:600;text-decoration:none}.filters a.active,.filters a:hover{border-color:var(--red);background:var(--red);color:white}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1.2rem}.pagination{display:flex;justify-content:space-between;gap:1rem;margin-top:2rem;color:#e3e1dc;font-size:1rem}.pagination a{display:inline-flex;align-items:center;gap:.55rem;color:white;text-decoration:none}.pagination img{filter:brightness(0) invert(1)}.empty{padding:2rem;border:1px solid rgba(255,255,255,.18);color:#e3e1dc;font-size:1.05rem}@media (max-width:700px){.grid{grid-template-columns:1fr}.pagination{flex-direction:column}}
</style>
