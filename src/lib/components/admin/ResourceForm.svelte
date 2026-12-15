<script lang="ts">
	import { untrack } from 'svelte';
	import { enhance } from '$app/forms';
	import ImageUpload from '#lib/components/admin/ImageUpload.svelte';
	import { fieldErrors } from '#lib/components/admin/field-errors';
	type Category = { id: string; name: string };
	type Resource = {
		id: string;
		title: string;
		description: string;
		resource_type: string;
		category_id: string | null;
		file_name: string | null;
		external_url: string | null;
		tags: string[];
		status: string;
		cover_alt: string;
	};
	let {
		categories,
		resource = null,
		coverUrl = null,
		error = '',
		invalid = []
	}: { categories: Category[]; resource?: Resource | null; coverUrl?: string | null; error?: string; invalid?: string[] } = $props();
	// Seeded from the props so the server-rendered form already shows the saved values.
	let title = $state(untrack(() => resource?.title ?? ''));
	let description = $state(untrack(() => resource?.description ?? ''));
	let externalUrl = $state(untrack(() => resource?.external_url ?? ''));
	$effect(() => {
		title = resource?.title ?? '';
		description = resource?.description ?? '';
		externalUrl = resource?.external_url ?? '';
	});

	// Uploads can take a while: ignore repeated clicks so the same content is not created twice.
	let submitting = $state(false);
</script>

<svelte:window onpageshow={() => (submitting = false)} />

{#if error}<div class="error" role="alert">{error}</div>{/if}
<form
	class="resource-form"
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
	<div class="main-fields">
		<section class="panel">
			<div class="panel-heading"><span>01</span><h2 class="display">Resource information</h2></div>
			<label><span>Title <span class="required" aria-hidden="true">*</span></span><input bind:value={title} name="title" required minlength="2" maxlength="180" /></label>
			<label>Description<textarea bind:value={description} name="description" rows="5" maxlength="5000"></textarea></label>
			<div class="row">
				<label>Type<select name="resource_type"><option value="link" selected={resource?.resource_type === 'link'}>Link</option><option value="tutorial" selected={resource?.resource_type === 'tutorial'}>Tutorial</option><option value="download" selected={(resource?.resource_type ?? 'download') === 'download'}>Download</option></select></label>
				<label>Category<select name="category_id"><option value="">Uncategorized</option>{#each categories as category}<option value={category.id} selected={resource?.category_id === category.id}>{category.name}</option>{/each}</select></label>
			</div>
			<label>External link<input bind:value={externalUrl} type="url" name="external_url" placeholder="https://…" /></label>
			<label>Tags <small>Comma separated.</small><input name="tags" value={resource?.tags?.join(', ') ?? ''} maxlength="500" /></label>
			{#if resource?.file_name}<p class="existing">Current file: <strong>{resource.file_name}</strong></p><label class="remove-file"><input type="checkbox" name="remove_file" /> Remove the current file</label>{/if}
			<label>Downloadable file <small>PDF, ZIP, MP4 or WebM <span class="token-sep" aria-hidden="true"></span>25 MB max</small><input type="file" name="file" accept=".pdf,.zip,.mp4,.webm,application/pdf,application/zip,video/mp4,video/webm" /></label>
		</section>
		<section class="panel">
			<div class="panel-heading"><span>02</span><h2 class="display">Cover image</h2></div>
			<ImageUpload
				label="Cover"
				hint="JPG, PNG, WebP or AVIF, up to 25 MB."
				inputName="cover"
				altName="cover_alt"
				altLabel="Cover alternative text"
				altValue={resource?.cover_alt ?? ''}
				currentUrl={coverUrl}
				currentLabel="Current cover"
			/>
		</section>
	</div>
	<aside class="aside-fields">
		<section class="panel">
			<div class="panel-heading"><span>03</span><h2 class="display">Visibility</h2></div>
			<label>Status<select name="status"><option value="draft" selected={(resource?.status ?? 'draft') === 'draft'}>Draft</option><option value="published" selected={resource?.status === 'published'}>Published</option><option value="archived" selected={resource?.status === 'archived'}>Archived</option></select></label>
			<p class="notice">Files are stored in a private bucket. Downloads are authorized on the server and the temporary URL expires after 5 minutes.</p>
		</section>
		<div class="actions"><button type="submit">{submitting ? 'Saving…' : 'Save resource'}</button><a href="/admin/recursos">Cancel</a></div>
	</aside>
</form>

<style>
	.resource-form{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(270px,.7fr);gap:1rem;align-items:start}.main-fields,.aside-fields{display:flex;flex-direction:column;gap:1rem}.aside-fields{position:sticky;top:1rem}.panel{padding:clamp(1rem,2.4vw,1.5rem);border:1px solid #d5d4ce;background:#faf9f6}.panel-heading{display:flex;align-items:center;gap:.6rem;margin-bottom:1.15rem}.panel-heading span{color:var(--red);font-family:var(--display);font-size:1.5rem}.panel-heading h2{margin:0;font-size:2rem;font-weight:400;line-height:1}.resource-form label{display:flex;flex-direction:column;gap:.35rem;margin-bottom:.9rem;color:#33322f;font-size:.96rem;font-weight:700}.resource-form label small{color:#777671;font-size:.88rem;font-weight:400}.resource-form input:not([type=checkbox]),.resource-form textarea,.resource-form select{width:100%;min-height:2.7rem;padding:.6rem .7rem;border:1px solid #cccbc5;border-radius:0;background:#fff;color:#222;font:400 .98rem var(--body)}.resource-form textarea{resize:vertical}.resource-form input[type=file]{min-height:0}.row{display:grid;grid-template-columns:1fr 1fr;gap:.8rem}.existing{color:#666;font-size:.96rem;overflow-wrap:anywhere}.remove-file{display:flex!important;flex-direction:row!important;align-items:center;gap:.5rem!important;color:#9e342b!important}.remove-file input{accent-color:var(--red)}.notice{margin:0;padding:.8rem;border-left:3px solid #668b70;background:#e6eee7;color:#5d675f;font-size:.92rem;line-height:1.55}.actions{display:flex;flex-direction:column;gap:.7rem}.actions button{min-height:2.8rem;border:0;background:var(--red);color:white;font-size:.94rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;cursor:pointer}.actions a{padding:.55rem;color:#777671;font-size:.94rem;text-align:center;text-decoration:none}.error{margin-bottom:1rem;padding:.8rem;border-left:3px solid var(--red);background:#f7e9e7;color:#7d2720;font-size:1rem}.required{color:var(--red)}@media(max-width:850px){.resource-form{grid-template-columns:minmax(0,1fr)}.aside-fields{position:static}}@media(max-width:520px){.row{grid-template-columns:1fr}}
</style>
