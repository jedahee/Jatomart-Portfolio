<script lang="ts">
	import { untrack } from 'svelte';
	import { enhance } from '$app/forms';
	import RichTextEditor from '#lib/components/admin/RichTextEditor.svelte';
	import ImageUpload from '#lib/components/admin/ImageUpload.svelte';
	import GalleryUpload from '#lib/components/admin/GalleryUpload.svelte';
	import { fieldErrors } from '#lib/components/admin/field-errors';
	import { toEditorHtml } from '#lib/rich-text/format';
	type Category = { id: string; name: string };
	type Asset = { id: string; alt_text: string; caption: string; signedUrl: string | null };
	type Project = {
		id: string;
		title: string;
		slug: string;
		excerpt: string;
		body: string;
		category_id: string | null;
		status: string;
		visibility: string;
		featured: boolean;
		cover_alt: string;
		video_url: string | null;
		external_url: string | null;
		meta_title: string | null;
		meta_description: string | null;
		tools: string[];
	};

	let {
		categories,
		project = null,
		gallery = [],
		signedCover = null,
		accessConfigured = false,
		error = '',
		invalid = [],
		initialVisibility = 'public'
	}: {
		categories: Category[];
		project?: Project | null;
		gallery?: Asset[];
		signedCover?: string | null;
		accessConfigured?: boolean;
		error?: string;
		invalid?: string[];
		initialVisibility?: 'public' | 'private' | 'protected';
	} = $props();

	// Uploads can take a while: ignore repeated clicks so the same content is not created twice.
	let submitting = $state(false);
	let visibility = $state<'public' | 'private' | 'protected'>(untrack(() => (project?.visibility as 'public' | 'private' | 'protected' | undefined) ?? initialVisibility));
	const urlPrefix = $derived(visibility === 'protected' ? '/privado/' : '/proyecto/');
</script>

<svelte:window onpageshow={() => (submitting = false)} />

{#if error}<div class="form-error" role="alert">{error}</div>{/if}

<form
	class="project-form"
	method="POST"
	enctype="multipart/form-data"
	aria-busy={submitting}
	use:fieldErrors={invalid}
	use:enhance={({ cancel }) => {
		if (submitting) {
			cancel();
			return;
		}
		submitting = true;
		return async ({ update }) => {
			submitting = false;
			await update({ reset: false });
		};
	}}
>
	<div class="form-main">
		<section class="form-panel">
			<div class="panel-heading"><span>01</span><h2 class="display">Project information</h2></div>
			<label><span>Project title <span class="required" aria-hidden="true">*</span></span><input name="title" required minlength="2" maxlength="180" value={project?.title ?? ''} placeholder="E.g.: name of the piece" /></label>
			<label>Project URL <small>{visibility === 'private' ? 'Admin only: visible inside the admin dashboard (and with Preview). It has no public or client URL.' : visibility === 'protected' ? `Client URL: ${urlPrefix}${project?.slug || 'project-name'} (password required).` : `Public URL: ${urlPrefix}${project?.slug || 'project-name'}`}</small><div class="slug-field" class:is-private={visibility === 'private'}><span>{visibility === 'private' ? 'Admin only' : urlPrefix}</span><input name="slug" maxlength="100" value={project?.slug ?? ''} placeholder="project-name" aria-describedby={visibility === 'private' ? undefined : undefined} /></div></label>
			<label>Short description <small>One sentence for the portfolio cards. 400 characters max.</small><textarea name="excerpt" rows="2" maxlength="400">{project?.excerpt ?? ''}</textarea></label>
			<div class="rte-field"><span class="field-title">Full description</span><RichTextEditor name="body" value={toEditorHtml(project?.body)} /></div>
			<label>Category<select name="category_id"><option value="">Uncategorized</option>{#each categories as category}<option value={category.id} selected={project?.category_id === category.id}>{category.name}</option>{/each}</select></label>
			<label>Tools used <small>Comma or line separated. Do not add tools that have not been confirmed.</small><textarea name="tools" rows="2" placeholder="Can be left empty">{project?.tools?.join(', ') ?? ''}</textarea></label>
			<label>External link<input type="url" name="external_url" value={project?.external_url ?? ''} placeholder="https://…" /></label>
			<label>Video URL <small>The video does not autoplay.</small><input type="url" name="video_url" value={project?.video_url ?? ''} placeholder="https://…" /></label>
			<div class="seo-box"><p class="field-title">SEO for this page</p><label>Search engine title<input name="meta_title" maxlength="180" value={project?.meta_title ?? ''} placeholder="Defaults to the project title" /></label><label>Search engine description<textarea name="meta_description" rows="2" maxlength="320" placeholder="Summary shown when shared and in search results">{project?.meta_description ?? ''}</textarea></label></div>
		</section>

		<section class="form-panel">
			<div class="panel-heading"><span>02</span><h2 class="display">Images</h2></div>
			<ImageUpload
				label="Cover image"
				hint="JPG, PNG, WebP or AVIF, up to 25 MB."
				inputName="cover"
				altName="cover_alt"
				altLabel="Cover alternative text"
				altValue={project?.cover_alt ?? ''}
				currentUrl={signedCover}
				currentLabel="Current cover"
			/>
			{#if gallery.length}
				<div class="gallery-preview">
					<p class="field-title">Current gallery</p>
					{#each gallery as asset}
						<label class="gallery-item">
							{#if asset.signedUrl}<img src={asset.signedUrl} alt="" />{/if}
							<span>{asset.alt_text || 'No alternative text'}</span>
							<input type="checkbox" name="remove_asset_ids" value={asset.id} />
							<span>Remove</span>
						</label>
					{/each}
				</div>
			{/if}
			<GalleryUpload />
		</section>
	</div>

	<aside class="form-aside">
		<section class="form-panel">
			<div class="panel-heading"><span>03</span><h2 class="display">Publishing</h2></div>
			<label>Status<select name="status"><option value="draft" selected={(project?.status ?? 'draft') === 'draft'}>Draft</option><option value="published" selected={project?.status === 'published'}>Published</option><option value="archived" selected={project?.status === 'archived'}>Archived</option></select></label>
			<fieldset>
				<legend>Visibility</legend>
				<label class="choice"><input type="radio" name="visibility" value="public" bind:group={visibility} /><span><strong>Public</strong><small>Visible in the portfolio once published.</small></span></label>
				<label class="choice"><input type="radio" name="visibility" value="private" bind:group={visibility} /><span><strong>Admin only</strong><small>Only appears inside the dashboard.</small></span></label>
				<label class="choice"><input type="radio" name="visibility" value="protected" bind:group={visibility} /><span><strong>Protected for clients</strong><small>Password access, non-indexed link.</small></span></label>
			</fieldset>
			<label>Client access password
				<small>{accessConfigured ? 'Leave empty to keep it; a new password invalidates previous access.' : 'If you choose “Protected”, add a password of at least 12 characters. It is stored hashed.'}</small>
				<input type="password" name="client_password" minlength="12" maxlength="256" autocomplete="new-password" />
			</label>
			<label class="choice featured"><input type="checkbox" name="featured" checked={project?.featured ?? false} /><span><strong>Feature on homepage</strong><small>Only applies to published public projects.</small></span></label>
		</section>
		<div class="actions">
			<button class="button button--draft" type="submit" name="intent" value="draft">Save draft</button>
			<button class="button button--publish" type="submit" name={project ? undefined : 'intent'} value={project ? undefined : 'published'}>{project ? 'Save changes' : 'Publish project'}</button>
			{#if project}<a class="preview-link" href={`/admin/proyectos/${project.id}/previsualizar`} target="_blank" rel="noopener noreferrer">Preview <img src="/icons/arrow-up-right.svg" alt="" width="16" height="16" class="icon-inline" /></a>{/if}
			<a href="/admin/proyectos">Cancel</a>
		</div>
		<p class="security-note"><strong>Protected files</strong>Images are stored in a private bucket. Pages only issue temporary URLs after checking permissions.</p>
	</aside>
</form>

<style>
	.project-form { display: grid; grid-template-columns: minmax(0,1.45fr) minmax(270px,.75fr); align-items: start; gap: 1rem; }
	.form-main { display: flex; flex-direction: column; gap: 1rem; }
	.form-aside { display: flex; flex-direction: column; gap: 1rem; }
	/* Only pin the sidebar when it fits on screen; otherwise its save buttons would stay out of reach. */
	@media (min-width: 861px) and (min-height: 1080px) { .form-aside { position: sticky; top: 1rem; } }
	.form-panel { padding: clamp(1rem,2.4vw,1.55rem); border: 1px solid #d5d4ce; background: #faf9f6; }
	.panel-heading { display: flex; align-items: center; gap: .65rem; margin-bottom: 1.2rem; }
	.panel-heading > span { color: var(--red); font-family: var(--display); font-size: 1.5rem; }
	.panel-heading h2 { margin: 0; font-size: 2rem; font-weight: 400; line-height: 1; }
	.project-form label:not(.choice):not(.gallery-item) { display: flex; flex-direction: column; gap: .35rem; margin-bottom: 1rem; color: #33322f; font-size: .96rem; font-weight: 700; }
	.project-form label small { color: #777671; font-size: .86rem; font-weight: 400; line-height: 1.6; }
	.project-form input:not([type=checkbox]):not([type=radio]), .project-form textarea, .project-form select { width: 100%; min-height: 3.2rem; padding: .8rem .85rem; border: 1px solid #b9b7b0; border-radius: 0; background: white; color: #1f1e1c; font: 400 1rem var(--body); }
	.project-form textarea { resize: vertical; }
	.slug-field { display: flex; align-items: center; border: 1px solid #cccbc5; background: white; }
	.slug-field > span { padding-left: .75rem; color: #5f5e59; font-size: .95rem; white-space: nowrap; }
	.slug-field input { min-width: 0; border: 0 !important; }
	.slug-field.is-private { background: #f3f2ee; }
	.slug-field.is-private > span { color: #777671; font-weight: 700; }
	.slug-field.is-private input { background: #f3f2ee; color: #555; }
	.required { color: var(--red); }
	.gallery-preview { margin: .2rem 0 1rem; }
	.field-title { color: #33322f; font-size: .96rem; font-weight: 700; }
	.rte-field { margin-bottom: 1.2rem; }
	.rte-field > .field-title { display: block; margin-bottom: .35rem; }
	.seo-box { margin-top: 1.2rem; padding: 1rem; border: 1px solid #e1e0db; background: #f2f1ed; }
	.gallery-item { display: flex; align-items: center; gap: .55rem; padding: .45rem 0; border-top: 1px solid #e3e2dd; color: #55544f; font-size: .88rem; }
	.gallery-item img { flex: 0 0 auto; width: 2.7rem; height: 2.2rem; object-fit: cover; background: #222; }
	.gallery-item > span:first-of-type { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; }
	.gallery-item input { margin-left: auto; accent-color: var(--red); }
	fieldset { margin: 0 0 1.1rem; padding: 0; border: 0; }
	legend { margin-bottom: .5rem; color: #33322f; font-size: .96rem; font-weight: 700; }
	.choice { display: flex; flex-direction: row !important; align-items: start; gap: .55rem !important; margin: 0 !important; padding: .7rem 0; border-top: 1px solid #e6e5df; }
	.choice > input { flex: 0 0 auto; margin: .15rem 0 0; accent-color: var(--red); }
	.choice strong, .choice small { display: block; }
	.choice strong { color: #33322f; font-size: .96rem; }
	.choice small { margin-top: .2rem; color: #5f5e59; font-size: .86rem !important; line-height:1.55; }
	.featured { border-bottom: 1px solid #e6e5df; }
	.actions { display: flex; flex-direction: column; gap: .55rem; }
	.button { display: flex; min-height: 2.9rem; align-items: center; justify-content: center; padding: .7rem; border: 0; color: white; font-size: .92rem; font-weight: 700; letter-spacing: .08em; text-decoration: none; text-transform: uppercase; cursor: pointer; }
	.button--draft { background: #282826; }
	.button--publish { background: var(--red); }
	.actions > a { padding: .5rem; color: #6b6a65; font-size: .9rem; text-align: center; text-decoration: none; }
	.actions > a.preview-link { display:inline-flex; align-items:center; justify-content:center; gap:.45rem; padding:.65rem; border:1px solid #c9c8c2; color:#333; font-weight:700; }
	.project-form[aria-busy='true'] .button { opacity: .6; cursor: progress; }
	.security-note { margin: 0; padding: 1rem; border-left: 4px solid #668b70; background: #e6eee7; color: #455247; font-size: .92rem; line-height: 1.7; }
	.security-note strong { display: block; margin-bottom: .25rem; color: #3d5943; }
	.form-error { margin-bottom: 1rem; padding: 1rem 1.1rem; border-left: 4px solid var(--red); background: #f7e9e7; color: #7d2720; font-size: .98rem; line-height:1.7; }
	@media (max-width: 860px) { .project-form { grid-template-columns: minmax(0,1fr); } }
</style>
