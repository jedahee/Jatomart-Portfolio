<script lang="ts">
	import ProjectForm from '#lib/components/admin/ProjectForm.svelte';
	import { invalidFrom } from '#lib/components/admin/field-errors';
	import type { ActionData, PageData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();
</script>

<svelte:head><title>Edit {data.project.title} — Admin</title><meta name="robots" content="noindex,nofollow" /></svelte:head>

<div class="heading"><div><span class="eyebrow">02 / Projects</span><h1 class="display">Edit project</h1><p>Change the content and control who can access it.</p></div><a href="/admin/proyectos"><img src="/icons/arrow-left.svg" alt="" width="18" height="18" class="icon-inline" /> Back to projects</a></div>
<ProjectForm
	categories={data.categories}
	project={data.project}
	gallery={data.gallery}
	signedCover={data.signedCover}
	accessConfigured={data.accessConfigured}
	error={form?.error ?? ''}
	invalid={invalidFrom(form)}
/>

<style>
	.heading { display: flex; align-items: end; justify-content: space-between; gap: 1rem; margin-bottom: 1.5rem; }
	.eyebrow { color: #777671; font-size: 1rem; font-weight: 700; letter-spacing: .14em; }
	h1 { margin: .4rem 0 .1rem; font-size: clamp(3rem,6vw,5rem); line-height: .85; }
	.heading p { margin: .65rem 0 0; color: #71706b; font-size: 1rem; }
	.heading > a { display: inline-flex; flex: 0 0 auto; align-items: center; gap: .45rem; color: #6b6a65; font-size: .94rem; text-decoration: none; }
	@media (max-width: 600px) { .heading { align-items: start; flex-direction: column; } }
</style>
