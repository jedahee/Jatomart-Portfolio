<script lang="ts">
	import { enhance } from '$app/forms';
	import ConfirmDeleteForm from '#lib/components/admin/ConfirmDeleteForm.svelte';
	import { platformLabel, statusLabel } from '#lib/admin-labels';
	import { platformFor, socialPlatforms } from '#lib/social-links';
	import { fieldErrors } from '#lib/components/admin/field-errors';
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
	let actionError = $state('');
	let linkError = $state('');
	let linkNotice = $state('');
	let adding = $state(false);
	let linkInvalid = $state<string[]>([]);
	let platformKey = $state('instagram');
	const selectedPlatform = $derived(platformFor(platformKey));
	const canAdd = $derived(data.profileId !== null && data.links.length < 12);
</script>
<svelte:head><title>Social media — Admin</title><meta name="robots" content="noindex,nofollow" /></svelte:head>
<div class="heading"><div><span class="eyebrow">07 / Digital presence</span><h1 class="display">Social media</h1><p>Profiles shown on the homepage, in the contact section and in the footer.</p></div></div>
<section class="channels">
	<div class="channels-title"><h2 class="display">Official profiles</h2><span>{data.links.length} of 12</span></div>
	{#if linkError}<p class="error" role="alert">{linkError}</p>{/if}
	{#if linkNotice}<p class="notice" role="status">{linkNotice}</p>{/if}
	<div class="channel-list">
		{#each data.links as link (link.id)}
			<article class="channel">
				<a class="channel-link" href={link.url} target="_blank" rel="me noopener noreferrer">
					<span class="mark display" aria-hidden="true">{platformFor(link.platform).mark}</span>
					<span class="copy"><strong>{link.label}</strong><small>{link.url.replace(/^https:\/\//, '')}</small></span>
					<img src="/icons/arrow-up-right.svg" alt="" width="16" height="16" class="icon-inline" />
				</a>
				<ConfirmDeleteForm
					action="?/remove"
					fieldValue={link.id}
					title="Remove this link?"
					message={`“${link.label}” will be removed from the homepage, the contact section and the footer.`}
					label="Remove"
					ariaLabel={`Remove ${link.label}`}
					onerror={(message) => (linkError = message)}
				/>
			</article>
		{:else}
			<p class="empty">No social links yet. Add your first profile below.</p>
		{/each}
	</div>
	<form
		class="add-link"
		method="POST"
		action="?/add"
		aria-busy={adding}
		use:fieldErrors={linkInvalid}
		use:enhance={() => {
			adding = true;
			linkError = '';
			linkNotice = '';
			linkInvalid = [];
			return async ({ result, update }) => {
				adding = false;
				if (result.type === 'success') linkNotice = 'Link added.';
				else linkError = String(result.type === 'failure' ? result.data?.error ?? 'Could not add the link.' : 'Could not add the link.');
				if (result.type === 'failure' && Array.isArray(result.data?.invalid)) linkInvalid = result.data.invalid;
				await update({ reset: result.type === 'success' });
			};
		}}
	>
		<label>Platform<select name="platform" bind:value={platformKey} disabled={!canAdd}>{#each socialPlatforms as platform}<option value={platform.key}>{platform.label}</option>{/each}</select></label>
		<label>Name on the site <small>{platformKey === 'other' ? 'Required for other platforms.' : 'Optional.'}</small><input name="label" maxlength="60" placeholder={selectedPlatform.label} disabled={!canAdd} /></label>
		<label>Profile link<input name="url" type="text" inputmode="url" maxlength="300" placeholder={selectedPlatform.hosts.length ? `${selectedPlatform.hosts[0]}/yourname` : 'https://…'} autocomplete="off" disabled={!canAdd} /></label>
		<button type="submit" disabled={!canAdd || adding}>{adding ? 'Adding…' : 'Add link'}</button>
	</form>
	<p class="hint">Icons are shown for {socialPlatforms.filter((platform) => platform.icon).map((platform) => platform.label).join(', ')}. Other platforms show their initials. “www.” and https are optional.{!canAdd && data.profileId !== null ? ' The list is full (12 links).' : ''}{data.profileId === null ? ' The profile record is missing; set it up in About me first.' : ''}</p>
</section>
<section class="featured-section"><div class="section-title"><div><span class="eyebrow">HOMEPAGE / MANUAL SELECTION</span><h2 class="display">Featured content</h2></div><a href="/admin/publicaciones">Manage posts <img src="/icons/arrow-up-right.svg" alt="" width="16" height="16" class="icon-inline" /></a></div>
	<p class="intro">Tick a post to show it on the homepage. Cards use the local image uploaded from the dashboard and do not load iframes until the visitor asks for them.</p>
	{#if actionError}<p class="error" role="alert">{actionError}</p>{/if}
	<div class="post-list">{#each data.publications as publication}<article><span class:live={publication.status === 'published'} class="dot"></span><div class="copy"><strong>{publication.title}</strong><small>{platformLabel(publication.platform, publication.platform_label)}<span class="token-sep" aria-hidden="true"></span>{statusLabel(publication.status)}</small></div><form method="POST" action="?/toggle" use:enhance={() => async ({ result, update }) => { await update({ reset: false }); if (result.type === 'failure') actionError = String(result.data?.error ?? 'Could not update.'); }}><input type="hidden" name="id" value={publication.id} /><button class:checked={publication.featured} aria-label={`${publication.featured ? 'Unfeature' : 'Feature'} ${publication.title}`}>{publication.featured ? 'Featured ✓' : 'Feature'}</button></form></article>{:else}<p class="empty">No posts added yet.</p>{/each}</div>
</section>
<style>
	.heading{margin-bottom:1.6rem}.eyebrow{color:#777671;font-size:1rem;font-weight:700;letter-spacing:.14em}h1{margin:.4rem 0 .1rem;font-size:clamp(3rem,6vw,5rem);line-height:.85}.heading p{margin:.65rem 0 0;color:#71706b;font-size:1rem}
	.channels,.featured-section{margin-bottom:1.5rem;padding:1.3rem;border:1px solid #d5d4ce;background:#faf9f6}
	.channels-title{display:flex;align-items:baseline;justify-content:space-between;gap:1rem;margin-bottom:1rem}.channels-title h2{margin:0;font-size:2rem;font-weight:400}.channels-title span{color:#777671;font-size:.92rem;font-weight:700;letter-spacing:.06em}
	.channel-list{border:1px solid #e1e0db;background:#fff}
	.channel{display:flex;align-items:center;gap:.7rem;padding:.7rem .8rem;border-top:1px solid #e8e7e2}.channel:first-child{border-top:0}
	.channel-link{display:flex;flex:1;min-width:0;align-items:center;gap:.8rem;color:#222;text-decoration:none}
	.channel-link:hover strong{text-decoration:underline;text-underline-offset:3px}
	.mark{display:grid;min-width:2.4rem;height:2.4rem;flex:0 0 auto;place-items:center;padding:0 .4rem;background:#252523;color:white;font-size:1.1rem}
	.copy{flex:1;min-width:0}.copy strong,.copy small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.copy strong{font-size:.98rem}.copy small{margin-top:.18rem;color:#777671;font-size:.86rem}
	.channel .icon-inline{color:var(--red)}
	.empty{padding:1rem;color:#777;font-size:1rem}
	.add-link{display:grid;grid-template-columns:minmax(9rem,.8fr) minmax(9rem,1fr) minmax(0,1.6fr) auto;align-items:end;gap:.6rem;margin-top:1rem;padding-top:1rem;border-top:1px solid #e1e0db}
	.add-link label{display:flex;min-width:0;flex-direction:column;gap:.3rem;color:#555;font-size:.88rem;font-weight:700}
	.add-link small{color:#777671;font-size:.8rem;font-weight:400}
	.add-link input,.add-link select{width:100%;min-height:2.6rem;padding:.5rem .6rem;border:1px solid #cccbc5;background:#fff;font-size:.98rem}
	.add-link button{min-height:2.6rem;padding:0 1.1rem;border:0;background:var(--red);color:white;font-size:.92rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;cursor:pointer}
	.add-link button:disabled,.add-link input:disabled,.add-link select:disabled{opacity:.55;cursor:not-allowed}
	.add-link[aria-busy='true'] button{opacity:.7;cursor:progress}
	.hint{margin:.8rem 0 0;color:#777671;font-size:.9rem;line-height:1.6}
	.notice{padding:.8rem;border-left:3px solid #5b9b69;background:#e9f3ec;color:#2f5a3b;font-size:1rem}
	.section-title{display:flex;align-items:end;justify-content:space-between;gap:1rem}.section-title h2{margin:.4rem 0 0;font-size:2rem;font-weight:400}.section-title>a{color:#666;font-size:.94rem;text-decoration:none}
	.intro{max-width:50rem;color:#777671;font-size:.98rem;line-height:1.6}
	.post-list{border:1px solid #e0dfd9}.post-list article{display:flex;align-items:center;gap:.7rem;padding:.7rem .8rem;border-top:1px solid #e8e7e2}.post-list article:first-child{border-top:0}.dot{width:.5rem;height:.5rem;flex:0 0 auto;border-radius:50%;background:#c9c8c2}.dot.live{background:#5b9b69}
	.post-list form{flex:0 0 auto}.post-list button{min-height:2.3rem;white-space:nowrap;padding:.45rem .6rem;border:1px solid #c9c8c2;background:transparent;color:#555;font-size:.88rem;cursor:pointer}.post-list button.checked{border-color:var(--red);background:var(--red);color:white}
	.error{padding:.8rem;border-left:3px solid var(--red);background:#f7e9e7;color:#7d2720;font-size:1rem}
	@media(max-width:900px){.add-link{grid-template-columns:1fr 1fr}.add-link label:nth-child(3){grid-column:1 / -1}.add-link button{grid-column:1 / -1}}
	@media(max-width:600px){.add-link{grid-template-columns:1fr}.section-title{align-items:start;flex-direction:column}}
	@media(max-width:520px){.post-list article{flex-wrap:wrap}.post-list .copy{flex:1 1 calc(100% - 1.5rem)}.post-list form{margin-left:auto}}
</style>
