<script lang="ts">
	import { enhance } from '$app/forms';
	import ImageUpload from '#lib/components/admin/ImageUpload.svelte';
	import { fieldErrors, invalidFrom } from '#lib/components/admin/field-errors';
	import type { ActionData, PageData } from './$types';
	let { data, form }: { data: PageData; form: ActionData } = $props();

	// Uploads can take a while: ignore repeated clicks so the same content is not created twice.
	let submitting = $state(false);
</script>
<svelte:window onpageshow={() => (submitting = false)} />
<svelte:head><title>About me — Admin</title><meta name="robots" content="noindex,nofollow" /></svelte:head>
<div class="heading"><div><span class="eyebrow">06 / Public profile</span><h1 class="display">About me</h1><p>Only add information verified by the owner; empty fields are never invented.</p></div></div>
{#if form?.error}<p class="error" role="alert">{form.error}</p>{/if}
{#if form?.success}<p class="success" role="status">Profile saved.</p>{/if}
{#if data.profile}
	<form
		class="profile-form"
		method="POST"
		enctype="multipart/form-data"
		aria-busy={submitting}
		use:fieldErrors={invalidFrom(form)}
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
		<div class="main">
			<section class="panel"><div class="panel-heading"><span>01</span><h2 class="display">Professional introduction</h2></div>
				<label>Full name<input name="full_name" required minlength="2" maxlength="150" value={data.profile.full_name} /></label>
				<label>Role or specialty<input name="role" required minlength="2" maxlength="120" value={data.profile.role} /></label>
				<label>Professional bio<textarea name="bio" rows="6" maxlength="5000">{data.profile.bio}</textarea><small>Avoid experience, clients or qualifications that have not been confirmed.</small></label>
				<label>Career path<textarea name="journey" rows="5" maxlength="5000">{data.profile.journey}</textarea><small>May stay empty while there is no information.</small></label>
			</section>
			<section class="panel"><div class="panel-heading"><span>02</span><h2 class="display">Specialties and tools</h2></div>
				<label>Specialties <small>One per line or comma-separated.</small><textarea name="specialties" rows="4">{data.profile.specialties?.join('\n') ?? ''}</textarea></label>
				<label>Tools <small>One per line or comma-separated.</small><textarea name="tools" rows="4">{data.profile.tools?.join('\n') ?? ''}</textarea></label>
			</section>
		</div>
		<aside class="aside">
			<section class="panel"><div class="panel-heading"><span>03</span><h2 class="display">Photography</h2></div>
				<p class="hint">Shown large on the public site: upload a square portrait of at least 1200 × 1200 px.</p>
				<ImageUpload
					label="Upload a new image"
					hint="JPG, PNG, WebP or AVIF, up to 25 MB."
					inputName="avatar"
					altName="avatar_alt"
					altLabel="Alternative text"
					altValue={data.profile.avatar_alt ?? ''}
					currentUrl={data.avatarUrl}
					currentLabel="Current portrait"
					currentAlt="Current portrait of José Antonio Tomás Naranjo"
				/>
			</section>
			<div class="actions"><button type="submit">{submitting ? 'Saving…' : 'Save profile'}</button></div>
			<p class="note">The site only shows fields with content. The rest appears as pending information.</p>
		</aside>
	</form>
{:else}<p class="error">The initial profile record was not found. Re-run the local migrations.</p>{/if}
<style>
	.heading{margin-bottom:1.5rem}.eyebrow{color:#777671;font-size:1rem;font-weight:700;letter-spacing:.14em}h1{margin:.4rem 0 .1rem;font-size:clamp(3rem,6vw,5rem);line-height:.85}.heading p{margin:.65rem 0 0;color:#71706b;font-size:1rem}.profile-form{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(270px,.7fr);gap:1rem;align-items:start}.main,.aside{display:flex;flex-direction:column;gap:1rem}.aside{position:sticky;top:1rem}.panel{padding:clamp(1rem,2.4vw,1.5rem);border:1px solid #d5d4ce;background:#faf9f6}.panel-heading{display:flex;align-items:center;gap:.6rem;margin-bottom:1.1rem}.panel-heading span{color:var(--red);font-family:var(--display);font-size:1.5rem}.panel-heading h2{margin:0;font-size:2rem;font-weight:400;line-height:1}.profile-form label{display:flex;flex-direction:column;gap:.35rem;margin-bottom:.9rem;color:#333;font-size:.96rem;font-weight:700}.profile-form label small{color:#777671;font-size:.88rem;font-weight:400}.profile-form input:not([type=file]),.profile-form textarea{width:100%;min-height:2.7rem;padding:.6rem .7rem;border:1px solid #cccbc5;background:#fff;color:#222;font:400 1rem var(--body)}.profile-form textarea{resize:vertical}.hint,.note{color:#777671;font-size:.92rem;line-height:1.55}.actions button{width:100%;min-height:2.8rem;border:0;background:var(--red);color:white;font-size:.94rem;font-weight:700;text-transform:uppercase;cursor:pointer}.error,.success{padding:.8rem;border-left:3px solid var(--red);background:#f7e9e7;color:#7d2720;font-size:1rem}.success{border-color:#54875f;background:#e6eee7;color:#405d46}@media(max-width:850px){.profile-form{grid-template-columns:minmax(0,1fr)}.aside{position:static}}
</style>
