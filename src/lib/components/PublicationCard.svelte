<script lang="ts">
	import { imageReady, reveal } from '#lib/actions/reveal';
	import type { PublicationCard as Publication } from '#lib/content';
	let { publication, index = 0 }: { publication: Publication; index?: number } = $props();
	let showEmbed = $state(false);

	const labels: Record<string, string> = {
		instagram: 'Instagram',
		facebook: 'Facebook',
		artstation: 'ArtStation',
		youtube: 'YouTube',
		threads: 'Threads',
		linkedin: 'LinkedIn',
		other: 'Post'
	};
	const icons: Record<string, string> = {
		instagram: '/icons/instagram.svg',
		facebook: '/icons/facebook.svg',
		artstation: '/icons/artstation.svg',
		youtube: '/icons/youtube.svg',
		threads: '/icons/threads.svg',
		linkedin: '/icons/linkedin.svg'
	};
	const actions: Record<string, string> = {
		instagram: 'View on Instagram',
		facebook: 'View on Facebook',
		artstation: 'View on ArtStation',
		youtube: 'Watch on YouTube',
		threads: 'View on Threads',
		linkedin: 'View on LinkedIn',
		other: 'Open post'
	};
	const kinds: Record<string, string> = {
		artstation: 'Artwork',
		youtube: 'Video'
	};

	const platform = $derived((publication.platform || 'other').toLowerCase());
	const label = $derived(publication.platform_label || labels[platform] || 'Post');
	const icon = $derived(icons[platform] ?? '/icons/external-link.svg');
	const action = $derived(actions[platform] || 'Open post');
	const kind = $derived(kinds[platform] ?? 'Post');
	const embedUrl = $derived(youtubeEmbed(publication.video_url ?? publication.source_url));

	function youtubeEmbed(value: string | null): string | null {
		if (!value) return null;
		try {
			const url = new URL(value);
			let id = '';
			if (url.hostname === 'youtu.be') id = url.pathname.slice(1);
			if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(url.hostname)) {
				id = url.searchParams.get('v') ?? url.pathname.match(/^\/(?:embed|shorts)\/([A-Za-z0-9_-]{11})/)?.[1] ?? '';
			}
			return /^[A-Za-z0-9_-]{11}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}?rel=0&autoplay=1` : null;
		} catch {
			return null;
		}
	}
</script>

<article class={`publication platform-${platform}`} use:reveal>
	<div class="card-top">
		<span class="platform-icon"><img src={icon} alt="" width="18" height="18" loading="lazy" decoding="async" /></span>
		<div class="platform-id">
			<p class="platform-name">{label}</p>
			<p class="platform-handle">@jatomart</p>
		</div>
	</div>

	<div class="visual">
		{#if embedUrl && showEmbed}
			<iframe
				class="embed"
				src={embedUrl}
				title={`Video: ${publication.title}`}
				referrerpolicy="strict-origin-when-cross-origin"
				allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
				allowfullscreen
			></iframe>
		{:else if publication.coverUrl}
			<img src={publication.coverUrl} alt="" loading="lazy" decoding="async" width="640" height="480" use:imageReady />
		{:else}
			<div class="visual-empty" aria-hidden="true">
				<img src={icon} alt="" width="42" height="42" />
				<span class="display">{String(index + 1).padStart(2, '0')}</span>
			</div>
		{/if}
		{#if embedUrl && !showEmbed}
			<button class="play-overlay" type="button" onclick={() => (showEmbed = true)} aria-label={`Play ${publication.title}`}>
				<span class="play-circle"><svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></span>
			</button>
		{/if}
	</div>

	<div class="copy">
		<p class="meta">{kind}</p>
		<h3>{publication.title}</h3>
		{#if publication.description}<p class="description">{publication.description}</p>{/if}
		{#if publication.source_url}
			<div class="card-footer">
				<a class="action-link" href={publication.source_url} target="_blank" rel="noopener noreferrer">
					<span>{action}</span>
					<img src="/icons/arrow-up-right.svg" alt="" width="18" height="18" />
				</a>
			</div>
		{/if}
	</div>
</article>

<style>
	.publication { min-width: 0; display: flex; flex-direction: column; border: 1px solid rgba(255,255,255,.16); background: #171716; overflow: hidden; }
	.card-top { display: flex; align-items: center; gap: .85rem; padding: 1rem 1.1rem; border-bottom: 1px solid rgba(255,255,255,.1); }
	.platform-icon { display: grid; place-items: center; width: 2.5rem; height: 2.5rem; flex: 0 0 auto; border: 1px solid rgba(255,255,255,.16); background: #111110; }
	.platform-icon img { width: 1.1rem; height: 1.1rem; filter: brightness(0) invert(1); }
	.platform-id { min-width: 0; }
	.platform-name { margin: 0; color: #f5f4ef; font-size: .98rem; font-weight: 700; line-height: 1.2; }
	.platform-handle { margin: .2rem 0 0; color: #cfcfca; font-size: .88rem; line-height: 1.2; }
	.platform-youtube .platform-icon { background: #ff0000; border-color: #ff0000; }
	.platform-instagram .platform-icon { background: linear-gradient(45deg, #f58529 0%, #dd2a7b 50%, #8134af 100%); border-color: transparent; }
	.platform-facebook .platform-icon { background: #1877f2; border-color: #1877f2; }
	.platform-artstation .platform-icon { background: #13aff0; border-color: #13aff0; }
	.platform-threads .platform-icon { background: #000; border-color: rgba(255,255,255,.4); }
	.visual { position: relative; overflow: hidden; aspect-ratio: 4 / 3; background: #10100f; }
	.visual img { width: 100%; height: 100%; object-fit: cover; display: block; filter: saturate(.82) contrast(1.02); transition: transform 220ms ease, opacity 800ms ease; }
	.publication:hover .visual img { transform: scale(1.015); }
	.visual-empty { display: flex; width: 100%; height: 100%; flex-direction: column; align-items: center; justify-content: center; gap: 1rem; color: #8c8a85; background: linear-gradient(160deg, #1e1d1b 0%, #121211 100%); }
	.visual-empty img { width: 2.8rem; height: 2.8rem; filter: brightness(0) invert(.72); }
	.visual-empty span { font-size: 3.5rem; line-height: .9; color: rgba(255,255,255,.35); }
	.play-overlay { position: absolute; inset: 0; display: grid; place-items: center; border: 0; background: linear-gradient(180deg, rgba(0,0,0,.08), rgba(0,0,0,.42)); cursor: pointer; }
	.play-circle { display: grid; place-items: center; width: 4.4rem; height: 4.4rem; border-radius: 50%; background: #d33b2d; color: white; box-shadow: 0 10px 28px rgba(0,0,0,.35); }
	.play-overlay:hover .play-circle { transform: scale(1.04); }
	.copy { display: flex; flex: 1; flex-direction: column; padding: 1.1rem 1.1rem 1.2rem; }
	.meta { margin: 0 0 .6rem; color: #d5d3cd; font-size: .84rem; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; }
	h3 { margin: 0; font-size: 1.35rem; font-weight: 700; line-height: 1.2; color: #f5f4ef; letter-spacing: -.01em; }
	.description { margin: .7rem 0 0; color: #dddbd6; font-size: .96rem; line-height: 1.7; }
	.card-footer { margin-top: auto; padding-top: 1.1rem; }
	.embed { width: 100%; height: 100%; border: 0; background: #000; }
</style>
