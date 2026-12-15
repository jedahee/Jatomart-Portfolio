<script lang="ts">
	import ProjectDetail from '#lib/components/ProjectDetail.svelte';
	import ProtectedProjectDetail from '#lib/components/ProtectedProjectDetail.svelte';
	import { statusLabel, visibilityLabels } from '#lib/admin-labels';
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
	const isLive = $derived(data.project.status === 'published' && data.project.visibility === 'public');
	const isProtected = $derived(data.project.visibility === 'protected');
</script>
<svelte:head><title>Client view preview — {data.project.title}</title><meta name="robots" content="noindex,nofollow" /></svelte:head>
<div class="preview-shell">
	<header class="preview-bar">
		<a href={`/admin/proyectos/${data.project.id}`}><img src="/icons/arrow-left.svg" alt="" width="18" height="18" class="icon-inline" /> Back to editing</a>
		<span>PREVIEW <span class="token-sep token-sep--light" aria-hidden="true"></span> {visibilityLabels[data.project.visibility] ?? data.project.visibility}<span class="token-sep token-sep--light" aria-hidden="true"></span> {isLive ? 'LIVE ON THE SITE' : statusLabel(data.project.status).toUpperCase()}</span>
	</header>
	{#if isProtected}
		<ProtectedProjectDetail project={data.project} coverUrl={data.coverUrl} bodyHtml={data.bodyHtml} gallery={data.gallery} showBack={false} />
	{:else}
		<ProjectDetail project={data.project} coverUrl={data.coverUrl} bodyHtml={data.bodyHtml} gallery={data.gallery} animated={false} showBack={false} />
	{/if}
</div>
<style>
	/* The preview reproduces the real client page inside the light admin shell. */
	/* Full-viewport overlay so the page gets the same width as the real site, not the admin content column. */
	.preview-shell { position: fixed; inset: 0; z-index: 50; overflow-y: auto; background: var(--ink); color: var(--paper); }
	.preview-bar { position: sticky; z-index: 4; top: 0; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: .5rem 1rem; min-height: 3rem; padding: .5rem var(--gutter); background: #d33b2d; color: white; font-size: .86rem; font-weight: 700; letter-spacing: .08em; }
	.preview-bar a { display: inline-flex; align-items: center; gap: .5rem; color: white; text-decoration: none; }
	.preview-bar .icon-inline { filter: brightness(0) invert(1); }
	@media (max-width: 600px) { .preview-bar { font-size: .72rem; } }
</style>
