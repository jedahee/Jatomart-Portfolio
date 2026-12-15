<script lang="ts">
	import { imageReady, reveal } from '#lib/actions/reveal';

	type GalleryImage = { signedUrl: string | null; fullUrl?: string | null; downloadUrl?: string | null; alt_text: string; caption?: string | null };
	let { images: allImages, animated = true }: { images: GalleryImage[]; animated?: boolean } = $props();

	function motion(node: HTMLElement, mode: 'fade' | 'clip' = 'fade') {
		if (animated) return reveal(node, mode);
		return undefined;
	}

	const images = $derived(allImages.filter((image): image is GalleryImage & { signedUrl: string } => Boolean(image.signedUrl)));

	let track: HTMLDivElement | undefined = $state();
	let dialog: HTMLDialogElement | undefined = $state();
	let index = $state(0);
	let viewing = $state(-1);
	let atStart = $state(true);
	let atEnd = $state(false);
	let dragging = $state(false);
	let dragMoved = false;
	let pressed = false;
	let pointerId = 0;
	let dragStartX = 0;
	let dragStartLeft = 0;

	const current = $derived(viewing >= 0 ? images[viewing] : null);

	$effect(() => {
		if (viewing < 0 || images.length < 2) return;
		for (const offset of [-1, 1]) {
			const neighbour = images[(viewing + offset + images.length) % images.length];
			const preload = new Image();
			preload.src = neighbour.fullUrl ?? neighbour.signedUrl;
		}
	});

	function step(): number {
		if (!track) return 0;
		const first = track.children[0] as HTMLElement | undefined;
		const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
		return first ? first.offsetWidth + gap : track.clientWidth;
	}

	function update() {
		if (!track) return;
		const max = track.scrollWidth - track.clientWidth;
		index = Math.min(images.length - 1, Math.round(track.scrollLeft / step()));
		atStart = track.scrollLeft <= 2;
		atEnd = track.scrollLeft >= max - 2;
	}

	function move(direction: 1 | -1) {
		track?.scrollBy({ left: direction * step(), behavior: 'smooth' });
	}

	function onPointerDown(event: PointerEvent) {
		dragMoved = false;
		pressed = event.pointerType === 'mouse' && event.button === 0;
		dragStartX = event.clientX;
		dragStartLeft = track?.scrollLeft ?? 0;
		pointerId = event.pointerId;
	}

	function onPointerMove(event: PointerEvent) {
		if (!pressed || !track) return;
		const delta = event.clientX - dragStartX;
		if (!dragging && Math.abs(delta) > 6) {
			dragging = true;
			dragMoved = true;
			track.setPointerCapture(pointerId);
		}
		if (dragging) track.scrollLeft = dragStartLeft - delta;
	}

	function onPointerUp() {
		pressed = false;
		if (!dragging || !track) return;
		dragging = false;
		const slideStep = step();
		const target = Math.round(track.scrollLeft / slideStep) * slideStep;
		track.scrollTo({ left: Math.min(target, track.scrollWidth - track.clientWidth), behavior: 'smooth' });
	}

	function open(position: number) {
		if (dragMoved) {
			dragMoved = false;
			return;
		}
		viewing = position;
		document.documentElement.style.overflow = 'hidden';
		dialog?.showModal();
	}

	function close() {
		dialog?.close();
	}

	function onClosed() {
		document.documentElement.style.overflow = '';
		if (track && viewing >= 0) track.scrollTo({ left: viewing * step(), behavior: 'instant' });
		viewing = -1;
	}

	function showNeighbour(direction: 1 | -1) {
		viewing = (viewing + direction + images.length) % images.length;
	}

	function onDialogClick(event: MouseEvent) {
		if (event.target === dialog) close();
	}

	function onDialogKey(event: KeyboardEvent) {
		if (event.key === 'ArrowRight') showNeighbour(1);
		if (event.key === 'ArrowLeft') showNeighbour(-1);
	}
</script>

<section class="gallery" use:motion aria-roledescription="carousel" aria-label="Project images">
	<div
		class="track"
		class:is-dragging={dragging}
		role="region"
		aria-label="Scrollable project images"
		bind:this={track}
		onscroll={update}
		onpointerdown={onPointerDown}
		onpointermove={onPointerMove}
		onpointerup={onPointerUp}
		onpointercancel={onPointerUp}
	>
		{#each images as image, i}
			<figure class="slide" role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${images.length}`}>
				<button type="button" class="frame" onclick={() => open(i)} aria-label={`Open image ${i + 1} full size`}>
					<img src={image.signedUrl} alt={image.alt_text} loading="lazy" decoding="async" draggable="false" use:imageReady />
					<span class="zoom-hint" aria-hidden="true"><img src="/icons/zoom-in.svg" alt="" width="22" height="22" /></span>
				</button>
				<figcaption>
					<span class="caption-index display">{String(i + 1).padStart(2, '0')}</span>
					{#if image.caption}<span class="caption-text">{image.caption}</span>{/if}
				</figcaption>
			</figure>
		{/each}
	</div>
	{#if images.length > 1}
		<div class="controls">
			<button type="button" class="nav" onclick={() => move(-1)} disabled={atStart} aria-label="Previous images">
				<img src="/icons/chevron-left.svg" alt="" width="22" height="22" />
			</button>
			<span class="count display">{String(index + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}</span>
			<button type="button" class="nav" onclick={() => move(1)} disabled={atEnd} aria-label="Next images">
				<img src="/icons/chevron-right.svg" alt="" width="22" height="22" />
			</button>
		</div>
	{/if}
</section>

<dialog
	class="lightbox"
	bind:this={dialog}
	aria-label="Image viewer"
	onclick={onDialogClick}
	onkeydown={onDialogKey}
	onclose={onClosed}
>
	{#if current}
		<div class="lb-inner">
			<div class="lb-top">
				<span class="count display">{String(viewing + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}</span>
				<div class="lb-actions">
					<a class="lb-action" href={current.downloadUrl ?? current.fullUrl ?? current.signedUrl} download aria-label="Download image" title="Download image">
						<img src="/icons/download.svg" alt="" width="20" height="20" />
					</a>
					<button type="button" class="lb-close" onclick={close} aria-label="Close image viewer">
						<img src="/icons/x.svg" alt="" width="20" height="20" />
					</button>
				</div>
			</div>
			<div class="lb-stage">
				<img class="lb-image" src={current.fullUrl ?? current.signedUrl} alt={current.alt_text} />
			</div>
			<div class="lb-bottom">
				{#if current.caption}<p class="lb-caption">{current.caption}</p>{/if}
				{#if images.length > 1}
					<div class="lb-controls">
						<button type="button" class="lb-nav" onclick={() => showNeighbour(-1)} aria-label="Previous image">
							<img src="/icons/chevron-left.svg" alt="" width="22" height="22" />
						</button>
						<button type="button" class="lb-nav" onclick={() => showNeighbour(1)} aria-label="Next image">
							<img src="/icons/chevron-right.svg" alt="" width="22" height="22" />
						</button>
					</div>
				{/if}
			</div>
		</div>
	{/if}
</dialog>

<style>
	.gallery { --gap: clamp(1rem, 2vw, 1.5rem); min-width: 0; max-width: 100%; margin-top: 2.5rem; }
	.track { position: relative; display: flex; gap: var(--gap); overflow-x: auto; scroll-snap-type: x mandatory; scroll-behavior: smooth; scrollbar-width: none; -ms-overflow-style: none; cursor: grab; }
	.track::-webkit-scrollbar { display: none; }
	.track.is-dragging { cursor: grabbing; scroll-snap-type: none; scroll-behavior: auto; user-select: none; }
	.slide { display: flex; flex: 0 0 calc((100% - var(--gap)) / 2); flex-direction: column; min-width: 0; margin: 0; border: 1px solid rgba(255,255,255,.16); background: #151514; scroll-snap-align: start; }
	.frame { position: relative; display: block; width: 100%; aspect-ratio: 4 / 3; padding: 0; overflow: hidden; border: 0; background: #1d1d1b; cursor: zoom-in; }
	.frame img { display: block; width: 100%; height: 100%; object-fit: cover; pointer-events: none; transition: transform 700ms cubic-bezier(.2,.7,.2,1), opacity 700ms ease; }
	.frame:hover img { transform: scale(1.03); }
	.frame::after { position: absolute; inset: 0; background: rgba(8,8,7,0); content: ''; transition: background 260ms ease; pointer-events: none; }
	.frame:hover::after, .frame:focus-visible::after { background: rgba(8,8,7,.28); }
	.zoom-hint { position: absolute; right: .9rem; bottom: .9rem; z-index: 1; display: grid; width: 2.9rem; height: 2.9rem; place-items: center; border: 1px solid rgba(255,255,255,.6); background: rgba(10,10,9,.82); opacity: 0; transform: translateY(8px) scale(.94); transition: opacity 240ms ease, transform 240ms ease, background 200ms ease, border-color 200ms ease; }
	.zoom-hint img { filter: brightness(0) invert(1); }
	.frame:hover .zoom-hint, .frame:focus-visible .zoom-hint { opacity: 1; transform: none; }
	.frame:hover .zoom-hint { background: var(--red); border-color: var(--red); }
	@media (hover: none) { .zoom-hint { opacity: 1; transform: none; } }
	.frame:focus-visible { outline: 2px solid var(--red); outline-offset: -2px; }
	figcaption { display: flex; flex: 1; align-items: flex-start; gap: .9rem; padding: 1rem 1.1rem 1.2rem; border-top: 1px solid rgba(255,255,255,.12); }
	.caption-index { flex: 0 0 auto; color: var(--red); font-size: 1.6rem; line-height: 1; }
	.caption-text { color: #dddbd6; font-size: .96rem; line-height: 1.6; }
	.controls { display: flex; align-items: center; justify-content: center; gap: 1.2rem; margin-top: 1.4rem; }
	.nav { display: grid; width: 3.2rem; height: 3.2rem; place-items: center; border: 1px solid rgba(255,255,255,.5); background: transparent; cursor: pointer; transition: background 160ms ease, border-color 160ms ease; }
	.nav img { filter: brightness(0) invert(1); }
	.nav:hover:not(:disabled), .nav:focus-visible { border-color: var(--red); background: var(--red); }
	.nav:disabled { border-color: rgba(255,255,255,.18); cursor: default; opacity: .4; }
	.count { min-width: 6rem; color: #e3e1dc; font-size: 1rem; font-weight: 700; letter-spacing: .14em; text-align: center; }

	.lightbox { width: 100vw; max-width: 100vw; height: 100vh; height: 100dvh; max-height: 100dvh; margin: 0; padding: 0; border: 0; background: rgba(8,8,7,.96); color: #f0eeea; }
	.lightbox::backdrop { background: transparent; }
	.lightbox[open] { animation: lb-in 380ms cubic-bezier(.2,.7,.2,1) both; }
	.lb-inner { display: flex; box-sizing: border-box; height: 100%; flex-direction: column; gap: 1rem; padding: 1.2rem clamp(1rem, 3vw, 3rem) 1.4rem; }
	.lb-top { display: flex; flex: 0 0 auto; align-items: center; justify-content: space-between; }
	.lb-actions { display: flex; gap: .6rem; }
	.lb-action, .lb-close { display: grid; width: 3rem; height: 3rem; place-items: center; border: 1px solid rgba(255,255,255,.5); background: transparent; color: inherit; cursor: pointer; transition: background 160ms ease, border-color 160ms ease; }
	.lb-action img, .lb-close img { filter: brightness(0) invert(1); }
	.lb-action:hover, .lb-action:focus-visible, .lb-close:hover, .lb-close:focus-visible { border-color: var(--red); background: var(--red); }
	.lb-stage { display: flex; min-height: 0; flex: 1; align-items: center; justify-content: center; }
	.lb-image { display: block; width: auto; height: auto; max-width: 100%; max-height: 100%; object-fit: contain; animation: lb-img 420ms cubic-bezier(.2,.7,.2,1) both; }
	.lb-bottom { display: flex; flex: 0 0 auto; flex-direction: column; align-items: center; gap: .9rem; text-align: center; }
	.lb-caption { margin: 0; max-width: 48rem; color: #dddbd6; font-size: 1rem; line-height: 1.6; }
	.lb-controls { display: flex; align-items: center; gap: 1rem; }
	.lb-nav { display: grid; width: 3.2rem; height: 3.2rem; place-items: center; border: 1px solid rgba(255,255,255,.5); background: rgba(8,8,7,.6); cursor: pointer; transition: background 160ms ease, border-color 160ms ease; }
	.lb-nav img { filter: brightness(0) invert(1); }
	.lb-nav:hover, .lb-nav:focus-visible { border-color: var(--red); background: var(--red); }
	@keyframes lb-in { from { opacity: 0; } to { opacity: 1; } }
	@keyframes lb-img { from { opacity: 0; transform: scale(.98); } to { opacity: 1; transform: none; } }
	@media (max-width: 700px) {
		.slide { flex-basis: 100%; }
		.lb-inner { padding: .8rem 1rem 1.2rem; }
	}
</style>
