<script lang="ts">
	import { enhance } from '$app/forms';
	import ConfirmDeleteForm from '#lib/components/admin/ConfirmDeleteForm.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	import { statusLabels, visibilityLabels } from '#lib/admin-labels';

	let deleteError = $state('');
</script>

<svelte:head><title>Projects — Admin</title><meta name="robots" content="noindex,nofollow" /></svelte:head>

<div class="page-heading">
	<div><span class="eyebrow">02 / Content</span><h1 class="display">Projects</h1><p>Manage public, private and protected pieces.</p></div>
	<a class="button button--red" href="/admin/proyectos/nuevo"> <img src="/icons/plus.svg" alt="" width="18" height="18" class="icon-inline icon-inline--light" /> New project</a>
</div>

<form class="filters" method="GET">
	<label class="search">Search projects<input name="buscar" value={data.filters.search} placeholder="Project title" /></label>
	<label>Category<select name="categoria"><option value="">All</option>{#each data.categories as category}<option value={category.id} selected={data.filters.categoryId === category.id}>{category.name}</option>{/each}</select></label>
	<label>Status<select name="estado"><option value="">All</option><option value="published" selected={data.filters.status === 'published'}>Published</option><option value="draft" selected={data.filters.status === 'draft'}>Draft</option><option value="archived" selected={data.filters.status === 'archived'}>Archived</option></select></label>
	<label>Visibility<select name="visibilidad"><option value="">All</option><option value="public" selected={data.filters.visibility === 'public'}>Public</option><option value="private" selected={data.filters.visibility === 'private'}>Admin only</option><option value="protected" selected={data.filters.visibility === 'protected'}>Protected</option></select></label>
	<button class="filter-button" type="submit">Filter</button>
</form>

{#if deleteError}<p class="error" role="alert">{deleteError}</p>{/if}

<div class="table-wrap">
	<table>
		<thead><tr><th>Project</th><th>Category</th><th>Status</th><th>Visibility</th><th>Updated</th><th><span class="sr-only">Actions</span></th></tr></thead>
		<tbody>
			{#each data.projects as project}
				<tr>
					<td><div class="project-cell">{#if project.coverUrl}<img src={project.coverUrl} alt="" width="56" height="42" loading="lazy" />{:else}<span class="empty-thumb" aria-hidden="true">JT</span>{/if}<div><a class="project-name" href={`/admin/proyectos/${project.id}`}>{project.title}</a><small>/{project.slug}</small></div></div></td>
					<td>{project.category?.name ?? 'Uncategorized'}</td>
					<td><span class="pill" class:live={project.status === 'published'}>{statusLabels[project.status]}</span></td>
					<td><span class:private={project.visibility !== 'public'}>{visibilityLabels[project.visibility]}</span>{#if project.featured}<small class="featured"><span class="token-sep" aria-hidden="true"></span>Featured</small>{/if}</td>
					<td>{new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' }).format(new Date(project.updated_at))}</td>
					<td class="actions-cell"><div class="actions row-actions">
						<form class="move-form" method="POST" action="?/move" use:enhance={() => async ({ update }) => { await update({ reset: false }); }}>
							<input type="hidden" name="id" value={project.id} /><input type="hidden" name="direction" value="up" />
							<button class="row-action row-action--icon" type="submit" aria-label={`Move ${project.title} up`} title="Move up">↑</button>
						</form>
						<form class="move-form" method="POST" action="?/move" use:enhance={() => async ({ update }) => { await update({ reset: false }); }}>
							<input type="hidden" name="id" value={project.id} /><input type="hidden" name="direction" value="down" />
							<button class="row-action row-action--icon" type="submit" aria-label={`Move ${project.title} down`} title="Move down">↓</button>
						</form>
						<a class="row-action" href={`/admin/proyectos/${project.id}`}>Edit</a>
						<ConfirmDeleteForm action="?/delete" fieldValue={project.id} title="Delete this project?" message={`“${project.title}” and its images will be removed. This cannot be undone.`} ariaLabel={`Delete ${project.title}`} onerror={(message) => (deleteError = message)} />
					</div></td>
				</tr>
			{:else}
				<tr><td colspan="6"><div class="empty"><strong>No matching projects yet.</strong><p>Add a piece or adjust the filters.</p><a href="/admin/proyectos/nuevo">Create project <img src="/icons/arrow-up-right.svg" alt="" width="16" height="16" class="icon-inline" /></a></div></td></tr>
			{/each}
		</tbody>
	</table>
</div>

<p class="result-note">Up to 50 projects are shown. Access to confidential files is enforced on the server.</p>

<style>
	.page-heading { display: flex; align-items: end; justify-content: space-between; gap: 1.5rem; margin-bottom: 1.8rem; }
	.eyebrow { color: #777671; font-size: 1rem; font-weight: 700; letter-spacing: .14em; }
	h1 { margin: .4rem 0 .1rem; font-size: clamp(3rem,6vw,5rem); line-height: .85; }
	.page-heading p { margin: .65rem 0 0; color: #71706b; font-size: 1rem; }
	.button { display: inline-flex; flex: 0 0 auto; min-height: 2.8rem; align-items: center; gap: .5rem; padding: .7rem 1rem; white-space: nowrap; color: white; font-size: .94rem; font-weight: 700; letter-spacing: .08em; text-decoration: none; text-transform: uppercase; }
	.filters { display: flex; flex-wrap: wrap; align-items: end; gap: .7rem; margin-bottom: 1rem; padding: .9rem; border: 1px solid #d5d4ce; background: #faf9f6; }
	.filters label { display: flex; min-width: 8.5rem; flex-direction: column; gap: .35rem; color: #6d6c66; font-size: 1rem; font-weight: 700; }
	.filters .search { flex: 1; min-width: 12rem; }
	input, select { min-height: 2.55rem; padding: .55rem .65rem; border: 1px solid #cccbc5; border-radius: 0; background: white; color: #20201e; font-size: .96rem; }
	.filter-button { min-height: 2.55rem; padding: 0 1rem; border: 0; background: #252523; color: white; font-size: .92rem; font-weight: 700; text-transform: uppercase; cursor: pointer; }
	.table-wrap { position: relative; overflow-x: auto; border: 1px solid #d5d4ce; background: #faf9f6; }
	table { width: 100%; border-collapse: collapse; text-align: left; }
	th { padding: .8rem .85rem; background: #e8e7e2; color: #676660; font-size: 1rem; letter-spacing: .08em; text-transform: uppercase; white-space: nowrap; }
	td { padding: .85rem; border-top: 1px solid #e6e5df; color: #55544f; font-size: .95rem; white-space: nowrap; }
	.project-name { color: #191918; font-size: 1rem; font-weight: 700; text-decoration: none; }
	.project-cell { display:flex;align-items:center;gap:.65rem; }
	.project-cell img,.empty-thumb { flex:0 0 auto;width:3.5rem;height:2.6rem;object-fit:cover;background:#252523; }
	.empty-thumb { display:grid;place-items:center;color:#aaa;font-family:var(--display);font-size:1.1rem; }
	td small { display: block; margin-top: .2rem; color: #8b8a84; font-size: 1rem; }
	td small.featured { display: inline; color: var(--red-dark); }
	.pill { padding: .3rem .45rem; background: #e5e4df; color: #6e6d67; font-size: 1rem; }
	.pill.live { background: #e0eee3; color: #41704b; }
	td > span.private { color: #a2382d; }
	.actions-cell .actions { flex-wrap: nowrap; justify-content: flex-end; }
	td:first-child { min-width: 13rem; white-space: normal; }
	th, td { padding-inline: .7rem; }
	td small.featured { display: flex; align-items: center; margin-top: .3rem; font-size: .86rem; }
	.project-cell > div { min-width: 0; }
	.project-name { overflow-wrap: anywhere; }
	td small { overflow-wrap: anywhere; }
	.empty { padding: 2rem 1rem; text-align: center; white-space: normal; }
	.empty strong { color: #222; }
	.empty p { color: #777671; }
	.empty a, .result-note { color: #777671; font-size: .94rem; }
	.result-note { margin-top: .8rem; }
	.error { padding: .8rem; border-left: 3px solid var(--red); background: #f7e9e7; color: #7d2720; font-size: 1rem; }
	@media (max-width: 700px) {
		.page-heading { align-items: start; flex-direction: column; }
		.filters { display: grid; grid-template-columns: 1fr 1fr; }
		.filters .search { grid-column: 1 / -1; min-width: 0; }
		.filters label { min-width: 0; }
		.filters .filter-button { grid-column: 1 / -1; }
	}
	/* Below this width the table no longer fits next to the sidebar: show each project as a card
	   so Edit/Delete never end up hidden behind a horizontal scroll. */
	@media (max-width: 1280px) {
		.table-wrap { overflow: visible; border: 0; background: transparent; }
		table, thead, tbody, tr, td { display: block; width: 100%; }
		thead { display: none; }
		tbody { display: flex; flex-direction: column; gap: .85rem; }
		tbody tr { padding: 1rem; border: 1px solid #d5d4ce; background: #faf9f6; }
		tbody td { padding: 0; border: 0; white-space: normal; }
		td:first-child { min-width: 0; }
		td:nth-child(2), td:nth-child(3), td:nth-child(4), td:nth-child(5) {
			display: inline-flex;
			width: auto;
			align-items: center;
			gap: .35rem;
			margin: .8rem .9rem 0 0;
			font-size: .86rem;
		}
		td:nth-child(2)::before,
		td:nth-child(3)::before,
		td:nth-child(4)::before,
		td:nth-child(5)::before {
			color: #8b8a84;
			font-size: .72rem;
			font-weight: 700;
			letter-spacing: .08em;
			text-transform: uppercase;
		}
		td:nth-child(2)::before { content: 'Category'; }
		td:nth-child(3)::before { content: 'Status'; }
		td:nth-child(4)::before { content: 'Visibility'; }
		td:nth-child(5)::before { content: 'Updated'; }
		.project-name { font-size: .95rem; }
		td small { font-size: .86rem; }
		.pill { font-size: .8rem; }
		.actions-cell .actions {
			flex-wrap: wrap;
			justify-content: flex-start;
			margin-top: .9rem;
			padding-top: .9rem;
			border-top: 1px solid #e6e5df;
		}
		.actions-cell { margin: 0; }
		.empty { white-space: normal; }
	}
</style>
