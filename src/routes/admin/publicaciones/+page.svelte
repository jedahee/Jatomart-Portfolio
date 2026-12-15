<script lang="ts">
	import ConfirmDeleteForm from '#lib/components/admin/ConfirmDeleteForm.svelte';
	import { platformLabel, statusLabel } from '#lib/admin-labels';
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
	let actionError = $state('');
</script>

<svelte:head><title>Posts — Admin</title><meta name="robots" content="noindex,nofollow" /></svelte:head>

<div class="heading"><div><span class="eyebrow">03 / Professional channels</span><h1 class="display">Posts</h1><p>Import links or create cards manually, without scraping.</p></div><a class="button" href={data.filters.type === 'video' ? '/admin/publicaciones/nueva?tipo=video' : '/admin/publicaciones/nueva'}> <img src="/icons/plus.svg" alt="" width="18" height="18" class="icon-inline icon-inline--light" /> {data.filters.type === 'video' ? 'Add video' : 'New post'}</a></div>
<form class="filters" method="GET"><label>Search<input name="buscar" value={data.filters.search} placeholder="Title" /></label><label>Type<select name="tipo"><option value="" selected={!data.filters.type}>All</option><option value="video" selected={data.filters.type === 'video'}>Videos</option><option value="embed" selected={data.filters.type === 'embed'}>Embeddable</option><option value="card" selected={data.filters.type === 'card'}>Cards</option></select></label><label>Status<select name="estado"><option value="">All</option><option value="published" selected={data.filters.status === 'published'}>Published</option><option value="draft" selected={data.filters.status === 'draft'}>Draft</option><option value="archived" selected={data.filters.status === 'archived'}>Archived</option></select></label><button>Filter</button></form>
{#if actionError}<p class="error" role="alert">{actionError}</p>{/if}
<div class="list">
	{#each data.publications as publication}
		<article>
			<div class="type-mark display" aria-hidden="true">{#if publication.presentation === 'card'}JT{:else}<img src="/icons/play.svg" alt="" width="18" height="18" />{/if}</div>
			<div class="copy"><h2>{publication.title}</h2><p>{platformLabel(publication.platform, publication.platform_label)}<span class="token-sep" aria-hidden="true"></span>{publication.presentation === 'video' ? 'Video' : publication.presentation === 'embed' ? 'Embeddable' : 'Card'}</p></div>
			<span class:published={publication.status === 'published'} class="status">{statusLabel(publication.status)}</span>
			{#if publication.featured}<span class="featured">FEATURED</span>{/if}
			<div class="actions row-actions">{#if publication.video_url}<a class="row-action external" href={publication.video_url} target="_blank" rel="noopener noreferrer">Open <img src="/icons/arrow-up-right.svg" alt="" width="16" height="16" class="icon-inline" /></a>{/if}<a class="row-action" href={`/admin/publicaciones/${publication.id}`}>Edit</a><ConfirmDeleteForm action="?/delete" fieldValue={publication.id} title="Delete this post?" message={`“${publication.title}” will be removed from the site. This cannot be undone.`} ariaLabel={`Delete ${publication.title}`} onerror={(message) => (actionError = message)} /></div>
		</article>
	{:else}<div class="empty"><p>{data.filters.type === 'video' ? 'No videos added.' : 'No posts yet.'}</p><a href={data.filters.type === 'video' ? '/admin/publicaciones/nueva?tipo=video' : '/admin/publicaciones/nueva'}>{data.filters.type === 'video' ? 'Add video' : 'Create post'} <img src="/icons/arrow-up-right.svg" alt="" width="16" height="16" class="icon-inline" /></a></div>{/each}
</div>
<p class="note">The latest 50 entries are shown. YouTube oEmbed is the only automatic import; everything else is added manually.</p>

<style>
	.heading { display:flex;align-items:end;justify-content:space-between;gap:1rem;margin-bottom:1.6rem; }
	.eyebrow { color:#777671;font-size:1rem;font-weight:700;letter-spacing:.14em; }
	h1 { margin:.4rem 0 .1rem;font-size:clamp(3rem,6vw,5rem);line-height:.85; }
	.heading p { margin:.65rem 0 0;color:#71706b;font-size:1rem; }
	.button { display:inline-flex;flex:0 0 auto;gap:.5rem;white-space:nowrap;min-height:2.8rem;align-items:center;padding:.7rem 1rem;background:var(--red);color:white;font-size:.94rem;font-weight:700;letter-spacing:.08em;text-decoration:none;text-transform:uppercase; }
	.filters { display:flex;align-items:end;gap:.7rem;margin-bottom:1rem;padding:.9rem;border:1px solid #d5d4ce;background:#faf9f6; }
	.filters label { display:flex;flex:1;min-width:0;flex-direction:column;gap:.35rem;color:#6d6c66;font-size:.88rem;font-weight:700; }
	.filters input,.filters select { width:100%;min-height:2.5rem;padding:.55rem;border:1px solid #cccbc5;background:#fff;font-size:.98rem; }
	.filters button { min-height:2.5rem;padding:0 1rem;border:0;background:#252523;color:white;font-size:.92rem;font-weight:700;text-transform:uppercase;cursor:pointer; }
	.list { border:1px solid #d5d4ce;background:#faf9f6; }
	.list article { display:flex;min-height:5.2rem;align-items:center;gap:1rem;padding:.8rem 1rem;border-top:1px solid #e6e5df; }
	.list article:first-child { border-top:0; }
	.type-mark img { width:1.1rem;height:1.1rem;filter:brightness(0) invert(1); }
	.type-mark { display:grid;width:2.5rem;height:2.5rem;flex:0 0 auto;place-items:center;background:#252523;color:white;font-size:1.1rem; }
	.copy { min-width:0;flex:1; }
	.copy h2 { overflow:hidden;margin:0;color:#222;font-size:1rem;text-overflow:ellipsis;white-space:nowrap; }
	.copy p { margin:.25rem 0 0;color:#777671;font-size:.9rem; }
	.status { padding:.28rem .45rem;background:#e4e3de;color:#666;font-size:.86rem; }
	.status.published { background:#e2efe5;color:#40754d; }
	.featured { color:var(--red-dark);font-size:.82rem;font-weight:700;letter-spacing:.08em; }
	.status,.featured { flex:0 0 auto;white-space:nowrap; }
	.empty { padding:2rem;text-align:center;color:#777671;font-size:1rem; }
	.empty a,.note { color:#777671;font-size:.96rem; }
	.note { margin-top:.8rem; }
	.error { padding:.8rem;border-left:3px solid var(--red);background:#f7e9e7;color:#7d2720;font-size:1rem; }
	@media(max-width:650px){.heading{align-items:start;flex-direction:column}.filters{flex-wrap:wrap}.filters label{flex:1 1 100%}.filters button{flex:1}.list article{flex-wrap:wrap;gap:.7rem}.copy{flex:1 1 calc(100% - 3.5rem)}.list .actions{margin-left:auto}.featured{display:none}}
</style>
