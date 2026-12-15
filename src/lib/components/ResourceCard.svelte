<script lang="ts">
	import { imageReady, reveal } from '#lib/actions/reveal';
	import type { ResourceCard as Resource } from '#lib/content';

	let { resource }: { resource: Resource } = $props();
	const href = $derived(resource.external_url
		? resource.external_url
		: resource.fileUrl ?? null);
</script>

<article class="resource" use:reveal>
	{#if resource.coverUrl}<img class="cover" src={resource.coverUrl} alt="" loading="lazy" decoding="async" width="640" height="360" use:imageReady />{/if}
	<span class="eyebrow">{resource.category?.name ?? 'Resource'}</span>
	<h3 class="display">{resource.title}</h3>
	<p>{resource.description}</p>
	{#if href}
		<a class="action-link download" href={href} target={resource.external_url ? '_blank' : undefined} rel={resource.external_url ? 'noopener noreferrer' : undefined}>
			{resource.external_url ? 'Open resource' : 'Download'} <img class="icon-inline" src="/icons/arrow-up-right.svg" alt="" width="18" height="18" />
		</a>
	{:else}
		<span class="pending">Link pending configuration</span>
	{/if}
</article>

<style>
	.resource { display: flex; min-height: 18rem; flex-direction: column; align-items: flex-start; padding: clamp(1.25rem,3vw,2.2rem); border: 1px solid rgba(255,255,255,.2); background: #151514; }
	.cover { width: calc(100% + clamp(2.5rem,6vw,4.4rem)); max-width: none; height: 10rem; margin: calc(clamp(1.25rem,3vw,2.2rem) * -1) calc(clamp(1.25rem,3vw,2.2rem) * -1) 1.2rem; object-fit: cover; background: #20201e; }
	.eyebrow { color: #e07a70; font-size: .88rem; }
	h3 { max-width: 22rem; margin: 1.4rem 0 .65rem; font-size: clamp(2rem,3vw,2.9rem); line-height: .95; }
	p { max-width: 34rem; margin: 0 0 1.5rem; color: #dddbd5; font-size: 1rem; line-height: 1.75; }
	.download { margin-top: auto; }
		.pending { margin-top: auto; color: #cfcdc7; font-size: .96rem; line-height:1.6; }
</style>
