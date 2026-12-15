<script lang="ts">
	import { onDestroy } from 'svelte';

	let {
		label,
		hint,
		inputName,
		altName,
		altLabel,
		altValue = '',
		currentUrl = null,
		currentLabel = 'Current image',
		currentAlt = ''
	}: {
		label: string;
		hint: string;
		inputName: string;
		altName: string;
		altLabel: string;
		altValue?: string;
		currentUrl?: string | null;
		currentLabel?: string;
		currentAlt?: string;
	} = $props();

	const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
	const maxBytes = 25 * 1024 * 1024;

	let previewUrl = $state<string | null>(null);
	let fileName = $state('');
	let hasFile = $state(false);

	function clearPreview() {
		if (previewUrl) URL.revokeObjectURL(previewUrl);
		previewUrl = null;
	}

	function pick(event: Event) {
		const field = event.currentTarget as HTMLInputElement;
		const file = field.files?.[0] ?? null;
		clearPreview();
		fileName = file?.name ?? '';
		hasFile = Boolean(file);
		if (!file) {
			field.setCustomValidity('');
			return;
		}
		if (!allowedTypes.includes(file.type)) {
			field.setCustomValidity(`Use a JPG, PNG, WebP or AVIF image. This file is ${file.type || 'of an unknown type'}.`);
		} else if (file.size > maxBytes) {
			field.setCustomValidity('The image must be 25 MB or smaller.');
		} else {
			field.setCustomValidity('');
			previewUrl = URL.createObjectURL(file);
		}
	}

	onDestroy(clearPreview);
</script>

<div class="image-field">
	{#if previewUrl}
		<figure class="preview"><img src={previewUrl} alt="Preview of the chosen file" /><figcaption>New: {fileName}</figcaption></figure>
	{:else if currentUrl}
		<figure class="preview"><img src={currentUrl} alt={currentAlt} /><figcaption>{currentLabel}</figcaption></figure>
	{/if}
	<label class="field">
		<span>{label}</span>
		<small>{hint}</small>
		<input type="file" name={inputName} accept="image/jpeg,image/png,image/webp,image/avif" onchange={pick} />
	</label>
	<label class="field">
		<span>{altLabel}{#if hasFile} <span class="required" aria-hidden="true">*</span>{/if}</span>
		<small>{hasFile ? 'Required now that a new image is selected. Describe what it shows.' : 'Describe what the image shows.'}</small>
		<input name={altName} value={altValue} maxlength="300" required={hasFile} minlength={hasFile ? 3 : undefined} aria-required={hasFile} />
	</label>
</div>

<style>
	.image-field { display: flex; flex-direction: column; }
	.preview { position: relative; width: min(100%, 340px); aspect-ratio: 1.5; margin: 0 0 1rem; overflow: hidden; background: #222; }
	.preview img { width: 100%; height: 100%; object-fit: cover; }
	.preview figcaption { position: absolute; right: .5rem; bottom: .5rem; max-width: calc(100% - 1rem); padding: .35rem .5rem; overflow: hidden; background: #111d; color: white; font-size: .82rem; text-overflow: ellipsis; white-space: nowrap; }
	.field { display: flex; flex-direction: column; gap: .35rem; margin-bottom: 1rem; color: #33322f; font-size: .96rem; font-weight: 700; }
	.field small { color: #777671; font-size: .86rem; font-weight: 400; line-height: 1.6; }
	.field input { width: 100%; min-height: 3.2rem; padding: .8rem .85rem; border: 1px solid #b9b7b0; border-radius: 0; background: white; color: #1f1e1c; font: 400 1rem var(--body); }
	.field input[type=file] { min-height: auto; padding: .65rem; }
	.required { color: var(--red); }
</style>
