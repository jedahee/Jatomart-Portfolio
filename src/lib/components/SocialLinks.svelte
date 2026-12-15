<script lang="ts">
	import { defaultSocialLinks, platformFor, type SocialLink } from '#lib/social-links';

	let { links = defaultSocialLinks, compact = false }: { links?: SocialLink[]; compact?: boolean } = $props();
</script>

<nav class:compact aria-label="Professional profiles">
	{#each links as social (social.id)}
		{@const platform = platformFor(social.platform)}
		<a
			class="social-link"
			href={social.url}
			target="_blank"
			rel="me noopener noreferrer"
			aria-label={`${social.label} (opens in a new tab)`}
		>
			{#if platform.icon}
				<img class="icon" src={platform.icon} alt="" width="24" height="24" loading="lazy" decoding="async" />
			{:else}
				<span class="icon-mark" aria-hidden="true">{platform.mark}</span>
			{/if}
			{#if !compact}<span class="label">{social.label}</span>{/if}
		</a>
	{/each}
</nav>

<style>
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
	}
	.social-link {
		display: inline-flex;
		min-height: 3.2rem;
		align-items: center;
		gap: 0.8rem;
		padding: 0.75rem 1rem;
		border: 1px solid rgba(245,244,239,.42);
		background: rgba(255,255,255,.03);
		color: #fff;
		font-size: 0.98rem;
		font-weight: 600;
		letter-spacing: 0.01em;
		text-decoration: none;
		transition: background 150ms ease, border-color 150ms ease, transform 150ms ease;
	}
	.social-link:hover,
	.social-link:focus-visible {
		border-color: #d33b2d;
		background: #d33b2d;
		transform: translateY(-1px);
	}
	.icon {
		display: block;
		width: 1.45rem;
		height: 1.45rem;
		flex: 0 0 auto;
		filter: brightness(0) invert(1);
	}
	.icon-mark {
		display: grid;
		width: 1.45rem;
		height: 1.45rem;
		flex: 0 0 auto;
		place-items: center;
		font-family: var(--display);
		font-size: 0.78rem;
		line-height: 1;
		letter-spacing: 0.04em;
	}
	.label { line-height: 1; }
	.compact { gap: .6rem; }
	.compact .social-link {
		min-height: 3rem;
		min-width: 3rem;
		justify-content: center;
		padding: .7rem;
		border-color: rgba(245,244,239,.3);
		background: rgba(255,255,255,.04);
	}
	.compact .social-link:hover,
	.compact .social-link:focus-visible { border-color: #d33b2d; background: #d33b2d; }
	.compact .icon { width: 1.35rem; height: 1.35rem; }
	@media (max-width: 640px) {
		.social-link { min-height: 3rem; padding: .7rem .85rem; font-size: .94rem; }
		.icon { width: 1.3rem; height: 1.3rem; }
		.compact .social-link { min-width: 2.9rem; min-height: 2.9rem; }
	}
</style>
