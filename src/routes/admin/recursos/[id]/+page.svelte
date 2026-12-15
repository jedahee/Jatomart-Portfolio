<script lang="ts">
	import ResourceForm from '#lib/components/admin/ResourceForm.svelte';
	import { invalidFrom } from '#lib/components/admin/field-errors';
	import type { ActionData, PageData } from './$types';
	let { data, form }: { data: PageData; form: ActionData } = $props();
</script>
<svelte:head><title>Edit {data.resource.title} — Admin</title><meta name="robots" content="noindex,nofollow" /></svelte:head>
<div class="heading"><div><span class="eyebrow">04 / Library</span><h1 class="display">Edit resource</h1><p>Update the content, file or publishing status.</p></div><a href="/admin/recursos"><img src="/icons/arrow-left.svg" alt="" width="18" height="18" class="icon-inline" /> Back to resources</a></div>
<ResourceForm categories={data.categories} resource={data.resource} coverUrl={data.coverUrl} error={form?.error ?? ''} invalid={invalidFrom(form)} />
<div class="file-note">{#if data.fileUrl}<a href={data.fileUrl} target="_blank" rel="noopener noreferrer">Open current file <img src="/icons/arrow-up-right.svg" alt="" width="16" height="16" class="icon-inline" /></a>{:else}<span>No attached file.</span>{/if}</div>
<style>
	.heading{display:flex;align-items:end;justify-content:space-between;gap:1rem;margin-bottom:1.5rem}.eyebrow{color:#777671;font-size:1rem;font-weight:700;letter-spacing:.14em}h1{margin:.4rem 0 .1rem;font-size:clamp(3rem,6vw,5rem);line-height:.85}.heading p{margin:.65rem 0 0;color:#71706b;font-size:1rem}.heading > a { display: inline-flex; flex: 0 0 auto; align-items: center; gap: .45rem; color: #6b6a65; font-size: .96rem; text-decoration: none; }.file-note{margin-top:1rem;font-size:.96rem;color:#777}.file-note a{color:#333}@media(max-width:600px){.heading{align-items:start;flex-direction:column}}
</style>
