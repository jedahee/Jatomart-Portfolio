<script lang="ts">
	import PublicationCard from '#lib/components/PublicationCard.svelte';
	let { data } = $props();
</script>
<svelte:head>
	<title>Social feed — JATOMART</title>
	<meta name="description" content="Selected posts from JATOMART across Instagram, ArtStation, YouTube and Threads." />
	<link rel="canonical" href={`${data.siteUrl}/publicaciones${data.page > 1 ? `?pagina=${data.page}` : ''}`} />
	<meta name="robots" content="index,follow,max-image-preview:large" />
	<meta property="og:type" content="website" />
	<meta property="og:title" content="Social feed — JATOMART" />
	<meta property="og:description" content="Selected posts from JATOMART across Instagram, ArtStation, YouTube and Threads." />
	<meta property="og:url" content={`${data.siteUrl}/publicaciones`} />
	<meta property="og:image" content={`${data.siteUrl}/images/identity-hero.webp`} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content="Social feed — JATOMART" />
	<meta name="twitter:description" content="Selected posts from JATOMART across Instagram, ArtStation, YouTube and Threads." />
	<meta name="twitter:image" content={`${data.siteUrl}/images/identity-hero.webp`} />
</svelte:head>
<header class="page-hero"><a class="back" href="/"><img src="/icons/arrow-left.svg" alt="" width="18" height="18" /> Home</a><div class="section-wrap"><div class="section-label"><span class="label-index display">03</span><span class="label-square" aria-hidden="true"></span><span class="label-text">On social</span></div><h1 class="display">Social feed</h1><p>Selected posts from real channels. External embeds only load when you ask for them.</p></div></header>
<main class="section-wrap page-main">
	<h2 class="sr-only">Social posts</h2>
	{#if data.publications.length}
		<div class="grid reveal-group">{#each data.publications as publication, index}<PublicationCard {publication} {index} />{/each}</div>
		{#if data.totalPages > 1}<nav class="pagination" aria-label="Pagination">{#if data.page > 1}<a href={`/publicaciones?pagina=${data.page - 1}`}><img src="/icons/arrow-left.svg" alt="" width="18" height="18" /> Previous</a>{:else}<span aria-hidden="true"></span>{/if}<span>Page {data.page} of {data.totalPages}</span>{#if data.page < data.totalPages}<a href={`/publicaciones?pagina=${data.page + 1}`}>Next <img src="/icons/arrow-up-right.svg" alt="" width="18" height="18" class="icon-inline" /></a>{:else}<span aria-hidden="true"></span>{/if}</nav>{/if}
	{:else}
		<div class="empty"><p>No posts in this selection yet.</p></div>
	{/if}
</main>
<style>
	.page-main{padding-block:2.5rem 5rem}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1.4rem}.pagination{display:flex;justify-content:space-between;gap:1rem;margin-top:2rem;color:#e3e1dc;font-size:1rem}.pagination a{display:inline-flex;align-items:center;gap:.55rem;color:white;text-decoration:none}.pagination img{filter:brightness(0) invert(1)}.empty{padding:2rem;border:1px solid rgba(255,255,255,.18);color:#e3e1dc;font-size:1.05rem}@media (max-width:1100px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media (max-width:700px){.grid{grid-template-columns:1fr}.pagination{flex-direction:column}}
</style>
