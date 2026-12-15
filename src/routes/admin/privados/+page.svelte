<script lang="ts">
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();

	function initials(name: string): string {
		const words = name.trim().split(/\s+/).filter(Boolean);
		const letters =
			words.length >= 2
				? words.slice(0, 2).map((word) => Array.from(word)[0] ?? '')
				: Array.from(words[0] ?? '').slice(0, 2);
		return letters.join('').toUpperCase() || 'PR';
	}
</script>
<svelte:head><title>Private area — Admin</title><meta name="robots" content="noindex,nofollow" /></svelte:head>
<div class="heading"><div><span class="eyebrow">05 / Confidential</span><h1 class="display">Private area</h1><p>Content split between admin-only work and password-shareable projects.</p></div><a class="button" href="/admin/proyectos/nuevo?visibilidad=protected"> <img src="/icons/plus.svg" alt="" width="18" height="18" class="icon-inline icon-inline--light" /> New private item</a></div>
<div class="explanation"><div><span class="mark display">01</span><h2 class="display">Admin only</h2><p>Never published or shared. Files live in a private bucket and are available only from the dashboard.</p></div><div><span class="mark display">02</span><h2 class="display">Protected for clients</h2><p>The password is verified on the server. The link stays out of the sitemap and images use temporary URLs that are revoked when the password changes.</p></div></div>
<div class="list">
	{#each data.projects as project}
		<article>
			<div class="type-mark display" aria-label={project.title}>{initials(project.title)}</div>
			<div class="copy"><h2>{project.title}</h2><p>{project.visibility === 'protected' ? 'Shareable with client' : 'Admin only'}<span class="token-sep" aria-hidden="true"></span>{project.status === 'published' ? 'Published' : project.status === 'draft' ? 'Draft' : 'Archived'}</p></div>
			<div class="row-actions">
				{#if project.visibility === 'protected' && project.status === 'published'}<a class="row-action row-action--accent" href={`/privado/${project.slug}`} target="_blank" rel="noopener noreferrer">Client access <img src="/icons/arrow-up-right.svg" alt="" width="16" height="16" class="icon-inline" /></a>{/if}
				<a class="row-action" href={`/admin/proyectos/${project.id}`}>Edit permissions</a>
			</div>
		</article>
	{:else}<div class="empty"><p>No private or protected projects.</p><a href="/admin/proyectos/nuevo?visibilidad=protected">Create private content <img src="/icons/arrow-up-right.svg" alt="" width="16" height="16" class="icon-inline" /></a></div>{/each}
</div>
<style>
	.heading{display:flex;align-items:end;justify-content:space-between;gap:1rem;margin-bottom:1.5rem}.eyebrow{color:#777671;font-size:1rem;font-weight:700;letter-spacing:.14em}h1{margin:.4rem 0 .1rem;font-size:clamp(3rem,6vw,5rem);line-height:.85}.heading p{max-width:42rem;margin:.65rem 0 0;color:#71706b;font-size:1rem}.button{display:inline-flex;flex:0 0 auto;gap:.5rem;white-space:nowrap;min-height:2.8rem;align-items:center;padding:.7rem 1rem;background:var(--red);color:white;font-size:.94rem;font-weight:700;text-decoration:none;text-transform:uppercase}.explanation{display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-bottom:1.3rem}.explanation>div{position:relative;padding:1.3rem;border:1px solid #d5d4ce;background:#faf9f6}.mark{color:var(--red);font-size:1.2rem}.explanation h2{margin:.6rem 0;font-size:1.8rem;font-weight:400}.explanation p{margin:0;color:#777671;font-size:.98rem;line-height:1.6}.list{border:1px solid #d5d4ce;background:#faf9f6}.list article{display:flex;align-items:center;gap:1rem;padding:.9rem 1rem;border-top:1px solid #e6e5df}.list article:first-child{border-top:0}.type-mark{display:grid;width:2.5rem;height:2.5rem;flex:0 0 auto;place-items:center;background:#252523;color:white}.copy{flex:1;min-width:0}.copy h2{margin:0;color:#222;font-size:1rem;overflow-wrap:anywhere}.copy p{margin:.25rem 0 0;color:#777671;font-size:.9rem}.empty{padding:2rem;text-align:center;color:#777;font-size:1rem}.empty a{color:#444}@media(max-width:700px){.heading{align-items:start;flex-direction:column}.explanation{grid-template-columns:1fr}.list article{flex-wrap:wrap;gap:.7rem}.copy{flex:1 1 calc(100% - 3.5rem)}.row-actions{margin-left:auto}}
</style>
