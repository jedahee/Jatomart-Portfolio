<script lang="ts">
	import { untrack } from 'svelte';
	import { enhance } from '$app/forms';
	import ImageUpload from '#lib/components/admin/ImageUpload.svelte';
	import { fieldErrors } from '#lib/components/admin/field-errors';
	type Category = { id: string; name: string };
	type Publication = {
		id: string;
		title: string;
		description: string;
		platform: string;
		platform_label: string;
		presentation: string;
		source_url: string | null;
		video_url: string | null;
		category_id: string | null;
		status: string;
		featured: boolean;
		published_at: string | null;
		cover_alt: string;
	};
	let {
		categories,
		publication = null,
		coverUrl = null,
		error = '',
		initialVideo = false,
		invalid = []
	}: {
		categories: Category[];
		publication?: Publication | null;
		coverUrl?: string | null;
		error?: string;
		initialVideo?: boolean;
		invalid?: string[];
	} = $props();

	// Seeded from the props so the server-rendered form already shows the saved values.
	let title = $state(untrack(() => publication?.title ?? ''));
	let platform = $state(untrack(() => publication?.platform ?? 'other'));
	let description = $state(untrack(() => publication?.description ?? ''));
	let sourceUrl = $state(untrack(() => publication?.source_url ?? ''));
	let videoUrl = $state(untrack(() => publication?.video_url ?? ''));
	let platformLabel = $state(untrack(() => publication?.platform_label ?? ''));
	let presentation = $state(untrack(() => publication?.presentation ?? (initialVideo ? 'video' : 'card')));
	let importedUrl = $state('');
	let importStatus = $state('');
	let previewError = $state('');
	let previewing = $state(false);

	$effect(() => {
		title = publication?.title ?? '';
		platform = publication?.platform ?? 'other';
		description = publication?.description ?? '';
		sourceUrl = publication?.source_url ?? '';
		videoUrl = publication?.video_url ?? '';
		platformLabel = publication?.platform_label ?? '';
		presentation = publication?.presentation ?? (initialVideo ? 'video' : 'card');
	});

	// Uploads can take a while: ignore repeated clicks so the same content is not created twice.
	let submitting = $state(false);

	async function importPreview() {
		importStatus = '';
		previewError = '';
		previewing = true;
		try {
			const response = await fetch('/api/social-preview', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ url: importedUrl })
			});
			const result = await response.json();
			if (!response.ok) throw new Error(result.message ?? result.error ?? 'Could not validate the URL.');
			importStatus = result.message;
			platform = result.platform;
			presentation = result.presentation;
			if (result.platformLabel && !platformLabel) platformLabel = result.platformLabel;
			if (result.title && !title) title = result.title;
			sourceUrl = result.canonicalUrl;
			if (result.platform === 'youtube') videoUrl = result.canonicalUrl;
		} catch (error) {
			previewError = error instanceof Error ? error.message : 'Could not preview the link.';
		} finally {
			previewing = false;
		}
	}
</script>

<svelte:window onpageshow={() => (submitting = false)} />

{#if error}<div class="error" role="alert">{error}</div>{/if}

<section class="import-panel">
	<div><span class="eyebrow">ASSISTED IMPORT</span><h2 class="display">Paste a URL</h2><p>YouTube can return the title and thumbnail through its public oEmbed API. Other networks require manual entry; nothing is scraped.</p></div>
	<div class="import-controls">
		<label for="import-url">Post URL</label>
		<div><input id="import-url" bind:value={importedUrl} type="url" placeholder="https://…" /><button type="button" class="button" onclick={importPreview} disabled={previewing}>{previewing ? 'Checking…' : 'Validate link'}</button></div>
		{#if previewError}<p class="import-error" role="alert">{previewError}</p>{/if}
		{#if importStatus}<p class="import-status" role="status">{importStatus}</p>{/if}
	</div>
</section>

<form
	class="publication-form"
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
			<div class="panel-heading"><span>01</span><h2 class="display">Content</h2></div>
			<label><span>Title <span class="required" aria-hidden="true">*</span></span><input bind:value={title} name="title" required minlength="2" maxlength="180" /></label>
			<label>Description<textarea bind:value={description} name="description" rows="5" maxlength="5000" placeholder="Add your own description or a short summary."></textarea></label>
			<div class="row">
				<label>Platform<select bind:value={platform} name="platform"><option value="instagram">Instagram</option><option value="facebook">Facebook</option><option value="artstation">ArtStation</option><option value="youtube">YouTube</option><option value="threads">Threads</option><option value="other">Other platform</option></select></label>
				<label><span>Platform name <small class="inline-hint">(Optional)</small></span><input bind:value={platformLabel} name="platform_label" maxlength="100" placeholder={platform === 'other' ? 'E.g.: Vimeo, TikTok…' : ''} /></label>
			</div>
			<label>Original link<input bind:value={sourceUrl} name="source_url" type="url" placeholder="https://…" /></label>
			<label>Video URL <small>Used to embed YouTube videos only when the visitor asks for them.</small><input bind:value={videoUrl} name="video_url" type="url" placeholder="https://…" /></label>
		</section>
		<section class="panel">
			<div class="panel-heading"><span>02</span><h2 class="display">Presentation</h2></div>
			<ImageUpload
				label="Cover"
				hint="JPG, PNG, WebP or AVIF, up to 25 MB."
				inputName="cover"
				altName="cover_alt"
				altLabel="Cover alternative text"
				altValue={publication?.cover_alt ?? ''}
				currentUrl={coverUrl}
				currentLabel="Current cover"
			/>
			<label>Category<select name="category_id"><option value="">Uncategorized</option>{#each categories as category}<option value={category.id} selected={publication?.category_id === category.id}>{category.name}</option>{/each}</select></label>
		</section>
	</div>
	<aside class="aside-fields">
		<section class="panel">
			<div class="panel-heading"><span>03</span><h2 class="display">Publish</h2></div>
			<label>Content type<select bind:value={presentation} name="presentation"><option value="card">Editorial card</option><option value="embed">Embeddable video</option><option value="video">External video</option></select></label>
			<label>Status<select name="status"><option value="draft" selected={(publication?.status ?? 'draft') === 'draft'}>Draft</option><option value="published" selected={publication?.status === 'published'}>Published</option><option value="archived" selected={publication?.status === 'archived'}>Archived</option></select></label>
			<label>Publication date<input name="published_date" type="date" value={publication?.published_at?.slice(0, 10) ?? new Date().toISOString().slice(0, 10)} /></label>
			<label class="check"><input type="checkbox" name="featured" checked={publication?.featured ?? false} /><span><strong>Show on homepage</strong><small>The homepage shows up to 3 posts.</small></span></label>
		</section>
		<div class="actions"><button type="submit" class="save">{submitting ? 'Saving…' : 'Save post'}</button><a href="/admin/publicaciones">Cancel</a></div>
		<p class="notice">Cover and video URLs are validated on the server. The player loads on demand.</p>
	</aside>
</form>

<style>
	.eyebrow { color: #777671; font-size: 1rem; font-weight: 700; letter-spacing: .14em; }
	.import-panel { display: grid; grid-template-columns: minmax(0,.8fr) minmax(0,1.2fr); gap: 1.5rem; margin-bottom: 1rem; padding: 1.3rem; border: 1px solid #d5d4ce; background: #e8e7e2; }
	.import-panel h2 { margin: .45rem 0; font-size: 2rem; font-weight: 400; }
	.import-panel p { margin: 0; color: #6b6a65; font-size:.96rem; line-height: 1.55; }
	.import-controls label { display: block; margin-bottom: .35rem; color: #33322f; font-size:.92rem; font-weight: 700; }
	.import-controls > div:first-of-type { display: flex; gap: .5rem; }
	input, textarea, select { min-height: 2.7rem; padding: .6rem .7rem; border: 1px solid #cccbc5; border-radius: 0; background: white; color: #222; font: 400 .98rem var(--body); }
	.import-controls input { flex: 1; min-width: 0; }
	.button { border: 0; padding: .65rem .8rem; background: #252523; color: white; font-size:.9rem; font-weight: 700; cursor: pointer; }
	.button:disabled { opacity: .6; }
	.import-error { margin-top: .5rem !important; color: #a2382d !important; }
	.import-status { margin-top: .5rem !important; color: #41704b !important; }
	.publication-form { display: grid; grid-template-columns: minmax(0,1.4fr) minmax(270px,.7fr); gap: 1rem; align-items: start; }
	.main-fields, .aside-fields { display: flex; flex-direction: column; gap: 1rem; }
	.aside-fields { position: sticky; top: 1rem; }
	.panel { padding: clamp(1rem,2.4vw,1.5rem); border: 1px solid #d5d4ce; background: #faf9f6; }
	.panel-heading { display: flex; gap: .6rem; align-items: center; margin-bottom: 1.15rem; }
	.panel-heading span { color: var(--red); font-family: var(--display); font-size: 1.5rem; }
	.panel-heading h2 { margin: 0; font-size: 2rem; font-weight: 400;line-height:1}
	.publication-form label:not(.check) { display: flex; flex-direction: column; gap: .35rem; margin-bottom: .9rem; color: #33322f; font-size:.96rem; font-weight: 700; }
	label small { color: #777671; font-size:.88rem; font-weight: 400; }
	.publication-form input:not([type=checkbox]), .publication-form textarea, .publication-form select { width: 100%; }
	.row { display: grid; grid-template-columns: 1fr 1fr; gap: .8rem; }
	.check { display: flex; gap: .6rem; padding-top: .6rem; border-top: 1px solid #e1e0db; }
	.check input { accent-color: var(--red); }
	.check strong, .check small { display: block; }
	.check strong { font-size:.96rem; }
	.check small { margin-top: .2rem; color: #777671; font-size:.88rem; }
	.actions { display: flex; flex-direction: column; gap: .7rem; }
	.save { min-height: 2.8rem; border: 0; background: var(--red); color: white; font-size:.94rem; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; cursor: pointer; }
	.actions a { padding: .55rem; color: #777671; font-size:.94rem; text-align: center; text-decoration: none; }
	.notice { margin: 0; padding: .8rem; border-left: 3px solid #668b70; background: #e6eee7; color: #5d675f; font-size:.9rem; line-height: 1.55; }
	.error { margin-bottom: 1rem; padding: .8rem; border-left: 3px solid var(--red); background: #f7e9e7; color: #7d2720; font-size:1rem; }
	.required { color: var(--red); }
	@media(max-width:850px){.publication-form,.import-panel{grid-template-columns:minmax(0,1fr)}.aside-fields{position:static}}
	@media(max-width:520px){.row{grid-template-columns:1fr}.import-controls>div:first-of-type{flex-direction:column}.import-panel{padding:1rem}}
</style>
