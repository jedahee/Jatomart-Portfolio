<script lang="ts">
	import { onDestroy } from 'svelte';

	const maxFiles = 12;
	const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
	const maxBytes = 25 * 1024 * 1024;

	type Item = { key: number; name: string; size: number; url: string | null; problem: string };
	let items = $state<Item[]>([]);
	let input: HTMLInputElement | undefined = $state();
	let nextKey = 0;

	function revoke() {
		items.forEach((item) => item.url && URL.revokeObjectURL(item.url));
	}

	function sizeLabel(bytes: number): string {
		return bytes > 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
	}

	function pick(event: Event) {
		const field = event.currentTarget as HTMLInputElement;
		revoke();
		const files = [...(field.files ?? [])];
		items = files.map((file) => {
			let problem = '';
			if (!allowedTypes.includes(file.type)) problem = `Not allowed (${file.type || 'unknown type'}). Use JPG, PNG, WebP or AVIF.`;
			else if (file.size > maxBytes) problem = 'Larger than 25 MB.';
			return {
				key: nextKey++,
				name: file.name,
				size: file.size,
				url: problem ? null : URL.createObjectURL(file),
				problem
			};
		});
		const firstProblem = items.find((item) => item.problem);
		field.setCustomValidity(
			files.length > maxFiles
				? `Choose up to ${maxFiles} images at a time.`
				: firstProblem
					? `${firstProblem.name}: ${firstProblem.problem}`
					: ''
		);
	}

	function clearSelection() {
		revoke();
		items = [];
		if (input) {
			input.value = '';
			input.setCustomValidity('');
		}
	}

	onDestroy(revoke);
</script>

<div class="gallery-field">
	<label class="field">
		<span>Add images to the gallery</span>
		<small>Up to {maxFiles} images, 25 MB each. Each new image needs its own alternative text.</small>
		<span class="picker">
			<input bind:this={input} class="picker-input" type="file" name="gallery" accept="image/jpeg,image/png,image/webp,image/avif" multiple onchange={pick} />
			<span class="picker-ui" aria-hidden="true">
				<span class="picker-icon">
					<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.3"/><path d="m21 15-4.8-4.8a1 1 0 0 0-1.4 0L5 20"/><path d="M12 11.5h5M14.5 9v5"/></svg>
				</span>
				<span class="picker-copy">
					<strong>Choose images</strong>
					<small>JPG, PNG, WebP or AVIF</small>
				</span>
			</span>
		</span>
	</label>

	{#if items.length}
		<div class="selection-head">
			<p><span class="required" aria-hidden="true">*</span> Alternative text is required for {items.length} new {items.length === 1 ? 'image' : 'images'}.</p>
			<button type="button" class="clear" onclick={clearSelection}>Clear selection</button>
		</div>
		<ol class="pending">
			{#each items as item, index (item.key)}
				<li class:has-problem={item.problem}>
					<div class="thumb">{#if item.url}<img src={item.url} alt="" />{:else}<span>?</span>{/if}</div>
					<div class="meta">
						<strong>{index + 1}. {item.name}</strong>
						<small>{sizeLabel(item.size)}</small>
						{#if item.problem}<em>{item.problem}</em>{/if}
						<label class="alt">
							<span>Alternative text <span class="required" aria-hidden="true">*</span></span>
							<input name="gallery_alt" maxlength="300" minlength="3" required={!item.problem} />
						</label>
					</div>
				</li>
			{/each}
		</ol>
	{/if}
</div>

<style>
	.gallery-field { display: flex; flex-direction: column; gap: .8rem; }
	.field { display: flex; flex-direction: column; gap: .35rem; margin-bottom: .2rem; color: #33322f; font-size: .96rem; font-weight: 700; }
	.field small { color: #777671; font-size: .86rem; font-weight: 400; line-height: 1.6; }
	.required { color: var(--red); }
	.picker { position: relative; display: block; margin-top: .35rem; }
	.picker-input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; z-index: 2; }
	.picker-ui { display: flex; align-items: center; gap: 1rem; min-height: 5.2rem; padding: 1rem 1.1rem; border: 1px dashed #b8b6af; background: #fcfcfa; color: #33322f; transition: border-color 140ms ease, background 140ms ease, transform 140ms ease; }
	.picker:hover .picker-ui, .picker-input:focus-visible + .picker-ui { border-color: #252523; background: #f3f2ee; }
	.picker-input:focus-visible + .picker-ui { outline: 2px solid #252523; outline-offset: 2px; }
	.picker-icon { display: grid; width: 3.1rem; height: 3.1rem; flex: 0 0 auto; place-items: center; border: 1px solid #d2d1cb; background: white; color: #252523; }
	.picker-copy { display: flex; flex-direction: column; gap: .2rem; }
	.picker-copy strong { font-size: .96rem; font-weight: 700; }
	.picker-copy small { color: #777671; font-size: .86rem; font-weight: 400; }
	.selection-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .6rem 1rem; }
	.selection-head p { margin: 0; color: #33322f; font-size: .92rem; font-weight: 700; }
	.clear { min-height: 2.3rem; padding: 0 .8rem; border: 1px solid #c9c8c2; background: transparent; color: #555; font-size: .86rem; cursor: pointer; }
	.pending { display: flex; flex-direction: column; gap: .6rem; margin: 0; padding: 0; list-style: none; }
	.pending li { display: grid; grid-template-columns: 6rem minmax(0,1fr); gap: .9rem; padding: .8rem; border: 1px solid #e0dfd9; background: #fff; }
	.pending li.has-problem { border-color: #d33b2d; background: #fdf3f2; }
	.thumb { width: 6rem; height: 4.5rem; overflow: hidden; background: #222; color: #bbb; display: grid; place-items: center; font-size: 1.4rem; }
	.thumb img { width: 100%; height: 100%; object-fit: cover; }
	.meta { display: flex; min-width: 0; flex-direction: column; gap: .2rem; }
	.meta strong { overflow: hidden; color: #222; font-size: .95rem; text-overflow: ellipsis; white-space: nowrap; }
	.meta small { color: #777671; font-size: .84rem; }
	.meta em { color: #a2382d; font-size: .88rem; font-style: normal; line-height: 1.5; }
	.alt { display: flex; flex-direction: column; gap: .3rem; margin-top: .45rem; color: #33322f; font-size: .9rem; font-weight: 700; }
	.alt input { width: 100%; min-height: 2.8rem; padding: .55rem .7rem; border: 1px solid #b9b7b0; border-radius: 0; background: white; color: #1f1e1c; font: 400 1rem var(--body); }
	@media (max-width: 520px) { .pending li { grid-template-columns: 4.5rem minmax(0,1fr); } .thumb { width: 4.5rem; height: 3.4rem; } }
</style>
