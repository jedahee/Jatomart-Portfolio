<script lang="ts">
	import { imageReady, reveal } from '#lib/actions/reveal';
	import type { ProjectCard as Project } from '#lib/content';

	let { project, index = 0 }: { project: Project; index?: number } = $props();
</script>

<a class="project-card" href={`/proyecto/${project.slug}`} aria-label={`View project: ${project.title}`} use:reveal>
	<div class="artwork">
		{#if project.coverUrl}
			<img
				src={project.coverUrl}
				alt=""
				loading="lazy"
				decoding="async"
				width="640"
				height="500"
				use:imageReady
			/>
		{:else}
			<div class="artwork-empty" aria-hidden="true">
				<div class="empty-frame">
					<span class="empty-mark"></span>
					<span class="empty-code display">JT / {String(index + 1).padStart(2, '0')}</span>
					<span class="empty-caption">3D PORTFOLIO</span>
				</div>
			</div>
		{/if}
		<span class="project-index display">{String(index + 1).padStart(2, '0')}</span>
		<span class="project-arrow" aria-hidden="true"><img src="/icons/arrow-up-right.svg" alt="" width="20" height="20" /></span>
	</div>
	<div class="card-meta">
		<div>
			{#if project.category}<p class="category">{project.category.name}</p>{/if}
			<h3 class="display">{project.title}</h3>
		</div>
		{#if project.excerpt}<p class="excerpt">{project.excerpt}</p>{/if}
	</div>
</a>

<style>
	.project-card { display: flex; min-width: 0; height: 100%; flex-direction: column; container-type: inline-size; color: inherit; text-decoration: none; }
	.artwork {
		position: relative;
		overflow: hidden;
		aspect-ratio: 1.28;
		background: #1b1b19;
	}
	.artwork img { width: 100%; height: 100%; object-fit: cover; transition: transform 450ms cubic-bezier(.2,.65,.3,1), opacity 800ms ease; }
	:global(html.js) .project-card:not(.is-visible) .artwork img { transform: scale(1.14); transition: opacity 800ms ease; }
	.project-card:hover .artwork img { transform: scale(1.035); }
	.artwork-empty {
		position: relative;
		display: grid;
		height: 100%;
		place-items: center;
		overflow: hidden;
		background: linear-gradient(160deg, #1d1d1b 0%, #121211 100%);
	}
	.artwork-empty::before {
		position: absolute;
		inset: 1.1rem;
		border: 1px solid rgba(255,255,255,.14);
		content: '';
	}
	.empty-frame { position:relative; display:flex; flex-direction:column; align-items:flex-start; gap:.8rem; padding:1.5rem; }
	.empty-mark { width:3.2rem; height:.8rem; border-top:2px solid var(--red); border-bottom:2px solid var(--red); }
	.empty-code { color: rgba(255,255,255,.78); font-size: clamp(2.4rem,4vw,4.5rem); line-height:.9; }
	.empty-caption { color:#cfcdc8; font-size:.82rem; font-weight:700; letter-spacing:.18em; }
	.project-index {
		position: absolute;
		top: .9rem;
		left: 1rem;
		font-size: 1.35rem;
		text-shadow: 0 1px 8px #000;
	}
	.project-arrow {
		position: absolute;
		right: .8rem;
		bottom: .8rem;
		display: grid;
		width: 2.8rem;
		aspect-ratio: 1;
		place-items: center;
		background: var(--red);
		transition: background 150ms ease;
	}
	.project-arrow img { width:1.25rem; height:1.25rem; filter: brightness(0) invert(1); }
	.project-card:hover .project-arrow { background: #f04f40; }
	.card-meta { display: flex; flex: 1; flex-direction: column; gap: .6rem; padding-top: .9rem; }
	.category { margin: 0 0 .35rem; color: #e07a70; font-size: .88rem; font-weight: 700; letter-spacing: .13em; text-transform: uppercase; }
	h3 { margin: 0; font-size: clamp(1.8rem,2.6vw,2.5rem); font-size: clamp(1.7rem, 10.5cqi, 2.5rem); line-height: .94; }
	.excerpt { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; line-clamp: 3; overflow: hidden; min-height: calc(3 * 1.65em); max-width: 36rem; margin: 0; color: #d7d5cf; font-size: .98rem; line-height: 1.65; }
	@media (max-width: 520px) {
		h3 { font-size: clamp(1.7rem, 7vw, 2.2rem); }
	}
	@media (prefers-reduced-motion: reduce) { .artwork img { transition: none; } }
</style>
