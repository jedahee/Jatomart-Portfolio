<script lang="ts">
	import { enhance } from '$app/forms';
	import { onMount } from 'svelte';
	import { reveal } from '#lib/actions/reveal';
	import ProjectCard from '#lib/components/ProjectCard.svelte';
	import ToolList from '#lib/components/ToolList.svelte';
	import PublicationCard from '#lib/components/PublicationCard.svelte';
	import ResourceCard from '#lib/components/ResourceCard.svelte';
	import SocialLinks from '#lib/components/SocialLinks.svelte';
	import { portfolioCategories, publicNavigation } from '#lib/content';
	import type { PageData } from './$types';

	let { data, form }: { data: PageData; form: { success?: boolean; error?: string; confirmationSent?: boolean } | null } = $props();
	let sent = $state(false);
	let confirmationSent = $state(false);
	let currentError = $state('');
	let menuOpen = $state(false);
	let turnstileHost: HTMLDivElement | undefined = $state();
	let turnstileWidgetId: string | undefined;
	let turnstileFailed = $state(false);

	type TurnstileApi = {
		render: (element: HTMLElement, options: Record<string, unknown>) => string;
		reset: (widgetId?: string) => void;
	};
	const turnstileWindow = () => window as Window & { turnstile?: TurnstileApi };

	function loadTurnstile(): Promise<TurnstileApi> {
		if (turnstileWindow().turnstile) return Promise.resolve(turnstileWindow().turnstile as TurnstileApi);
		return new Promise((resolve, reject) => {
			const script = document.createElement('script');
			script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
			script.async = true;
			script.onload = () => (turnstileWindow().turnstile ? resolve(turnstileWindow().turnstile as TurnstileApi) : reject());
			script.onerror = () => reject();
			document.head.append(script);
		});
	}

	onMount(() => {
		if (!data.turnstileSiteKey || !turnstileHost) return;
		let cancelled = false;
		loadTurnstile()
			.then((api) => {
				if (cancelled || !turnstileHost) return;
				turnstileWidgetId = api.render(turnstileHost, { sitekey: data.turnstileSiteKey, theme: 'dark' });
			})
			.catch(() => (turnstileFailed = true));
		return () => (cancelled = true);
	});

	function toggleMenu(force?: boolean) {
		menuOpen = force ?? !menuOpen;
		document.body.classList.toggle('nav-open', menuOpen);
	}

	function onWindowKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && menuOpen) toggleMenu(false);
	}

	type Category = { id: string; name: string; slug: string; sort_order: number };
	const categories = $derived(
		(data.categories.length
			? data.categories
			: portfolioCategories.map((category, index) => ({
					id: category.slug,
					name: category.label,
					slug: category.slug,
					sort_order: index
				})) as Category[])
	);
	const personSchema = $derived(
		JSON.stringify({
			'@context': 'https://schema.org',
			'@graph': [
				{
					'@type': 'Person',
					name: data.profile.full_name,
					alternateName: 'JATOMART',
					jobTitle: data.profile.role,
					description: data.site?.site_description ?? 'Portfolio of José Antonio Tomás Naranjo (JATOMART), 3D Artist & Rigger.',
					url: `${data.siteUrl ?? 'http://localhost:5173'}/`,
					image: `${data.siteUrl ?? 'http://localhost:5173'}/images/linkedin-banner.jpg`,
					knowsAbout: data.profile.specialties ?? [],
					sameAs: data.socialLinks.map((link) => link.url)
				},
				{
					'@type': 'WebSite',
					name: data.site?.site_title ?? 'JATOMART — 3D Artist & Rigger',
					url: `${data.siteUrl ?? 'http://localhost:5173'}/`,
					inLanguage: 'en'
				}
			]
		}).replace(/</g, '\\u003c')
	);

	function beginContact() {
		sent = false;
		confirmationSent = false;
		currentError = '';
		return async ({ result, update }: { result: any; update: (options?: { reset?: boolean }) => Promise<void> }) => {
			// Keep what the visitor typed when something fails; clear it once the message is stored.
			await update({ reset: result.type === 'success' });
			// Human-verification tokens are single use: get a fresh challenge after every attempt.
			if (turnstileWidgetId) turnstileWindow().turnstile?.reset(turnstileWidgetId);
			if (result.type === 'success' && result.data?.success) {
				sent = true;
				confirmationSent = Boolean(result.data?.confirmationSent);
			}
			if (result.type === 'failure') currentError = result.data?.error ?? 'The message could not be sent.';
		};
	}
</script>

<svelte:head>
	<title>{data.site?.site_title ?? 'JATOMART — 3D Artist & Rigger'}</title>
	<meta
		name="description"
		content={data.site?.site_description ?? 'Portfolio of José Antonio Tomás Naranjo (JATOMART), 3D Artist & Rigger.'}
	/>
	<meta name="robots" content="index,follow,max-image-preview:large" />
	<link rel="canonical" href={`${data.siteUrl ?? 'http://localhost:5173'}/`} />
	<meta property="og:type" content="website" />
	<meta property="og:title" content={data.site?.site_title ?? 'JATOMART — 3D Artist & Rigger'} />
	<meta property="og:description" content={data.site?.site_description ?? 'Portfolio of José Antonio Tomás Naranjo (JATOMART), 3D Artist & Rigger.'} />
	<meta property="og:url" content={`${data.siteUrl ?? 'http://localhost:5173'}/`} />
	<meta property="og:image" content={`${data.siteUrl ?? 'http://localhost:5173'}/images/identity-hero.webp`} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={data.site?.site_title ?? 'JATOMART — 3D Artist & Rigger'} />
	<meta name="twitter:description" content={data.site?.site_description ?? 'Portfolio of José Antonio Tomás Naranjo (JATOMART), 3D Artist & Rigger.'} />
	<meta name="twitter:image" content={`${data.siteUrl ?? 'http://localhost:5173'}/images/identity-hero.webp`} />
	{@html `<script type="application/ld+json">${personSchema}</script>`}
</svelte:head>

<a class="skip-link" href="#content">Skip to content</a>
<svelte:window onkeydown={onWindowKeydown} />
<header class="site-header">
	<div class="header-inner">
		<a class="brand" href="#home" aria-label="JATOMART, home">
			<span class="brand-mark" aria-hidden="true"><img src="/images/logo-ja.png" alt="" width="256" height="256" /></span>
			<span class="brand-wordmark">JATOMART<span class="brand-dot">.</span></span>
		</a>
		<nav id="main-nav" class="main-nav" aria-label="Main navigation">
			{#each publicNavigation as item}
				<a href={item.href} onclick={() => toggleMenu(false)}>{item.label}</a>
			{/each}
			<a class="nav-contact" href="#contact" onclick={() => toggleMenu(false)}>
				<span>Contact</span>
				<img class="icon-inline" src="/icons/arrow-up-right.svg" alt="" width="18" height="18" />
			</a>
		</nav>
		<a class="header-cta" href="#contact" onclick={() => toggleMenu(false)}>
			<span>Contact</span>
			<img class="icon-inline" src="/icons/arrow-up-right.svg" alt="" width="18" height="18" />
		</a>
		<button class="menu-toggle" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} aria-controls="main-nav" onclick={() => toggleMenu()}>
			<img src={menuOpen ? '/icons/x.svg' : '/icons/menu.svg'} alt="" width="28" height="28" />
		</button>
	</div>
</header>

<main id="content">
	<section id="home" class="hero" aria-labelledby="hero-title">
		<div class="hero-backdrop" aria-hidden="true">
			<img class="hero-photo" src="/images/linkedin-banner.jpg" alt="" width="1400" height="349" fetchpriority="high" decoding="async" />
			<div class="hero-overlay"></div>
		</div>
		<div class="hero-grid"></div>
		<div class="hero-content">
			<div class="hero-kicker"><span class="hero-tag">3D Character Craft</span></div>
			<p class="hero-overline">Portfolio of</p>
			<h1 id="hero-title" class="display">JATOM<br /><span>ART.</span></h1>
			<div class="hero-role">
				<span class="role-mark" aria-hidden="true"></span>
				<p>3D Artist <span>&amp;</span> Rigger</p>
			</div>
			<div class="hero-bottom">
				<SocialLinks links={data.socialLinks} />
				<a class="scroll-cue" href="#about"><span>Explore</span><span class="scroll-line" aria-hidden="true"></span><img src="/icons/arrow-up-right.svg" alt="" width="18" height="18" class="scroll-arrow" /></a>
			</div>
		</div>
		<div class="hero-side-note" aria-hidden="true"><span>FORM / FUNCTION / MOTION</span><span>3D / RIGGING / MODELING</span></div>
		<div class="hero-index display" aria-hidden="true">01 <span>/ 05</span></div>
	</section>

	<section id="about" class="about" aria-labelledby="about-title">
		<div class="section-wrap about-inner">
			<div class="about-photo" use:reveal>
				<div class="photo-frame">
					<img
						src={data.profile.avatarUrl}
						alt={data.profile.avatar_alt || 'Portrait of José Antonio Tomás Naranjo'}
						width="1200"
						height="1200"
						loading="lazy"
						decoding="async"
					/>
					<span class="photo-corner" aria-hidden="true"></span>
				</div>
				<p class="photo-caption">3D ARTIST <span class="caption-square" aria-hidden="true"></span> RIGGER</p>
			</div>
			<div class="about-copy" use:reveal>
				<div class="section-label">
					<span class="label-index display">01</span>
					<span class="label-square" aria-hidden="true"></span>
					<span class="label-text">About me</span>
				</div>
				<h2 id="about-title" class="display">{data.profile.full_name}</h2>
				<p class="about-role">{data.profile.role}</p>
				{#if data.profile.bio}
					<p class="bio">{data.profile.bio}</p>
				{:else}
					<p class="bio pending-copy">Professional bio placeholder. Replace this text from the admin panel with the real profile description.</p>
				{/if}
				{#if data.profile.journey}
					<p class="journey">{data.profile.journey}</p>
				{/if}
				{#if data.profile.specialties?.length}
					<div class="tag-list" aria-label="Specialties">
						{#each data.profile.specialties as specialty}<span>{specialty}</span>{/each}
					</div>
				{/if}
				{#if data.profile.tools?.length}
					<div class="tool-row"><span>TOOLS</span><ToolList tools={data.profile.tools} /></div>
				{/if}
				<a class="text-link" href="https://es.linkedin.com/in/jatomart" target="_blank" rel="me noopener noreferrer">Professional profile <span class="sr-only">(opens in a new tab)</span></a>
			</div>
		</div>
	</section>

	<section id="portfolio" class="portfolio-section" aria-labelledby="portfolio-title">
		<div class="section-wrap">
			<div class="section-heading" use:reveal>
				<div>
					<div class="section-label section-label--light"><span class="label-index display">02</span><span class="label-square" aria-hidden="true"></span><span class="label-text">Selected work</span></div>
					<h2 id="portfolio-title" class="display">Portfolio</h2>
				</div>
				<p>A selection of 3D modeling and rigging work. Each piece is built to speak for itself.</p>
			</div>
			{#each categories as category, categoryIndex}
				{@const categoryProjects = data.projects.filter((project) => project.category?.slug === category.slug).slice(0, 4)}
				<div class="category-block" use:reveal>
					<div class="category-heading">
						<div class="category-title">
							<span class="category-count"><span class="count-square" aria-hidden="true"></span>{String(categoryIndex + 1).padStart(2, '0')} / CATEGORY</span>
							<h3 class="display">{category.name}</h3>
						</div>
						<a class="action-link category-link" href={`/portfolio?categoria=${category.slug}`}>View all {category.name} projects <img src="/icons/arrow-up-right.svg" alt="" width="18" height="18" /></a>
					</div>
					{#if categoryProjects.length}
						<div class="project-grid reveal-group">
							{#each categoryProjects as project, index}
								<ProjectCard {project} {index} />
							{/each}
						</div>
					{:else}
						<div class="empty-projects">
							<span class="empty-box" aria-hidden="true"></span>
							<p>{category.name} projects will appear here when they are ready to be published.</p>
						</div>
					{/if}
				</div>
			{/each}
			<div class="all-portfolio"><a class="button" href="/portfolio">View full portfolio <img class="icon-inline" src="/icons/arrow-up-right.svg" alt="" width="18" height="18" /></a></div>
		</div>
	</section>

	<section id="social" class="social-section section-wrap" aria-labelledby="social-title">
		<div class="section-heading" use:reveal>
			<div>
				<div class="section-label section-label--light"><span class="label-index display">03</span><span class="label-square" aria-hidden="true"></span><span class="label-text">On social</span></div>
				<h2 id="social-title" class="display">Social feed</h2>
			</div>
			<p>Selected posts from real channels. External content only loads when you choose to open it.</p>
		</div>
		{#if data.publications.length}
			<div class="publication-grid reveal-group">
				{#each data.publications as publication, index}
					<PublicationCard {publication} {index} />
				{/each}
			</div>
			<div class="all-portfolio"><a class="button" href="/publicaciones">View all posts <img class="icon-inline" src="/icons/arrow-up-right.svg" alt="" width="18" height="18" /></a></div>
		{:else}
			<div class="empty-editorial">
				<p class="display">No noise.<br /><span>Just work.</span></p>
				<div class="empty-note"><span class="empty-box" aria-hidden="true"></span><p>Selected posts will appear here once they are added from the admin panel.</p></div>
			</div>
		{/if}
	</section>

	<section id="resources" class="resources-section" aria-labelledby="resources-title">
		<div class="section-wrap">
			<div class="section-heading" use:reveal>
				<div>
					<div class="section-label section-label--light"><span class="label-index display">04</span><span class="label-square" aria-hidden="true"></span><span class="label-text">Shared resources</span></div>
					<h2 id="resources-title" class="display">Resources</h2>
				</div>
				<p>Tutorials, useful links and downloads gathered in one place.</p>
			</div>
			{#if data.resources.length}
				<div class="resource-grid reveal-group">
					{#each data.resources as resource}<ResourceCard {resource} />{/each}
				</div>
				<div class="all-portfolio"><a class="button" href="/recursos">View all resources <img class="icon-inline" src="/icons/arrow-up-right.svg" alt="" width="18" height="18" /></a></div>
			{:else}
				<div class="resource-empty">
					<span class="resource-number display">R—01</span>
					<p>A library in progress.<br /><span>Resources added by the author will be available here.</span></p>
				</div>
			{/if}
		</div>
	</section>

	<section id="contact" class="contact-section section-wrap" aria-labelledby="contact-title">
		<div class="contact-intro" use:reveal>
			<div class="section-label section-label--light"><span class="label-index display">05</span><span class="label-square" aria-hidden="true"></span><span class="label-text">Let's talk</span></div>
			<h2 id="contact-title" class="display">Got a<br /><span>project</span> in mind?</h2>
			<p>Tell me a bit about what you are working on. I read every message personally.</p>
			<SocialLinks links={data.socialLinks} compact />
		</div>
		<form class="contact-form" use:reveal method="POST" action="?/contact" use:enhance={beginContact}>
			{#if sent || form?.success}
				<div class="form-feedback success" role="status">
					{confirmationSent || form?.confirmationSent
						? 'Message sent. A confirmation has been emailed to you, so you know it arrived.'
						: 'Message received. Thanks for reaching out.'}
				</div>
			{/if}
			{#if currentError || form?.error}
				<div class="form-feedback error" role="alert">{currentError || form?.error}</div>
			{/if}
			<div class="honeypot" aria-hidden="true">
				<label for="company_website">Leave this field empty</label>
				<input id="company_website" name="company_website" tabindex="-1" autocomplete="off" />
			</div>
			<input type="hidden" name="form_token" value={data.contactToken} />
			<div class="field-row">
				<label>Name<input name="name" autocomplete="name" required minlength="2" maxlength="120" /></label>
				<label>Email<input name="email" type="email" autocomplete="email" required maxlength="254" /></label>
			</div>
			<label>Subject<input name="subject" required minlength="2" maxlength="180" /></label>
			<label>Message<textarea name="message" rows="5" required minlength="10" maxlength="5000"></textarea></label>
			{#if !data.privacyReady}
				<p class="privacy-pending" role="note">The form will be enabled once the privacy policy is published by the site owner.</p>
			{/if}
			<label class="privacy-check">
				<input name="privacy_accepted" type="checkbox" required />
				<span>I have read the <a href="/privacidad">privacy policy</a> and I agree to the processing of my data to answer this inquiry.</span>
			</label>
			{#if data.turnstileSiteKey}
				<div class="turnstile" bind:this={turnstileHost}></div>
				{#if turnstileFailed}<p class="form-note" role="alert">The verification check could not load. Disable content blockers and reload the page.</p>{/if}
			{/if}
			<button class="button" type="submit" disabled={!data.privacyReady || !data.contactToken}>Send message <img class="icon-inline" src="/icons/arrow-up-right.svg" alt="" width="18" height="18" /></button>
			<p class="form-note">Your details are used only to respond to this message.</p>
		</form>
	</section>
</main>

<footer class="site-footer">
	<div class="footer-top section-wrap" use:reveal>
		<a class="footer-brand display" href="#home">JATOMART<span>.</span></a>
		<div class="footer-profession">José Antonio Tomás Naranjo<br /><span>3D Artist &amp; Rigger</span></div>
		<SocialLinks links={data.socialLinks} compact />
	</div>
	<div class="footer-bottom section-wrap">
		<p>© {new Date().getFullYear()} José Antonio Tomás Naranjo</p>
		<nav aria-label="Legal links"><a href="/aviso-legal">Legal notice</a><a href="/privacidad">Privacy</a></nav>
		<a class="footer-contact" href="#contact">Contact <img class="icon-inline icon-inline--muted" src="/icons/arrow-up-right.svg" alt="" width="16" height="16" /></a>
	</div>
</footer>

<style>
	.skip-link { position: absolute; z-index: 20; top: .5rem; left: .5rem; padding: .9rem 1.1rem; transform: translateY(-160%); background: white; color: black; font-size: 1rem; }
	.skip-link:focus { transform: translateY(0); }
	.site-header { position: sticky; z-index: 10; top: 0; min-height: 5.6rem; border-bottom: 1px solid rgba(255,255,255,.16); background: rgba(10,10,9,.97); backdrop-filter: blur(8px); }
	.header-inner { display: flex; width: min(100%, 1600px); min-height: 5.6rem; align-items: center; justify-content: space-between; gap: 1.5rem; margin: auto; padding: .85rem var(--gutter); }
	.brand { display: inline-flex; align-items: center; gap: 1rem; min-width: max-content; color: white; text-decoration: none; }
	.brand-mark { display: grid; width: 3.2rem; height: 3.2rem; place-items: center; border: 1px solid rgba(255,255,255,.28); background: #161615; }
	.brand-mark img { display: block; width: 72%; height: 72%; object-fit: contain; }
	.brand-wordmark { font-family: var(--display); font-size: 2rem; line-height: .9; letter-spacing: .06em; }
	.brand-dot, .footer-brand span { color: var(--red); }
	.main-nav { display: flex; align-items: center; gap: clamp(1rem,2vw,2.2rem); }
	.main-nav a, .header-cta { color: #eceae5; font-size: .98rem; font-weight: 600; letter-spacing: .02em; text-decoration: none; transition: color 140ms ease, border-color 140ms ease, background 140ms ease; }
	.main-nav a { padding: .35rem 0; border-bottom: 2px solid transparent; }
	.main-nav a:hover, .main-nav a:focus-visible { color: white; border-color: var(--red); }
	.header-cta { display: inline-flex; align-items: center; gap: .55rem; margin-left: .5rem; padding: .75rem 1rem; border: 1px solid var(--paper); color: var(--paper); background: transparent; font-size: .92rem; }
	.header-cta:hover, .header-cta:focus-visible { color: white; border-color: var(--red); background: var(--red); }
	.nav-contact { display: none; }
	.icon-inline { width: 1.1rem; height: 1.1rem; flex: 0 0 auto; filter: brightness(0) invert(1); }
	.icon-inline--muted { width: 1rem; height: 1rem; opacity: .9; }
	.menu-toggle { display: none; width: 3.25rem; height: 3.25rem; padding: 0; border: 1px solid rgba(255,255,255,.24); background: transparent; cursor: pointer; place-items: center; }
	.menu-toggle img { width: 1.7rem; height: 1.7rem; filter: brightness(0) invert(1); }

	.hero { position: relative; display: flex; min-height: min(860px, calc(100svh - 5.6rem)); align-items: center; overflow: hidden; background: #10100f; border-bottom: 1px solid rgba(255,255,255,.12); }
	.hero-backdrop { position: absolute; inset: 0; }
	.hero-photo { width: 100%; height: 100%; object-fit: cover; object-position: center 35%; filter: grayscale(1) contrast(1.08) brightness(.55); transform: scale(1.02); }
	.hero-overlay { position: absolute; inset: 0; background: linear-gradient(90deg, rgba(10,10,9,.92) 0%, rgba(10,10,9,.78) 34%, rgba(10,10,9,.38) 72%, rgba(10,10,9,.62) 100%), linear-gradient(180deg, rgba(10,10,9,.18) 0%, rgba(10,10,9,.05) 35%, rgba(10,10,9,.55) 100%); }
	.hero-grid { position: absolute; inset: 0; background: linear-gradient(90deg, transparent 0, transparent calc(100% - 1px), rgba(255,255,255,.08) calc(100% - 1px)); background-size: min(38vw, 34rem) 100%; opacity: .45; pointer-events: none; }
	.hero-content { position: relative; z-index: 1; width: min(100%, 1600px); margin-inline: auto; padding: clamp(3.6rem,7vw,7.4rem) var(--gutter); }
	.hero-kicker { display: inline-flex; align-items: center; gap: 1rem; color: #f0eeea; font-size: .92rem; font-weight: 700; letter-spacing: .18em; }
	.hero-tag { padding: .55rem .9rem; border: 1px solid rgba(255,255,255,.6); background: rgba(10,10,9,.55); color: #fff; font-size: .95rem; font-weight: 800; letter-spacing: .2em; text-transform: uppercase; }
	.hero-overline { margin: 2.4rem 0 1.2rem .25rem; color: #f1f0eb; font-size: clamp(1.1rem,2vw,1.55rem); letter-spacing: .08em; text-transform: uppercase; }
	.hero h1 { max-width: 980px; margin: 0; font-size: clamp(5.6rem,15vw,14rem); line-height: .73; letter-spacing: -.01em; }
	.hero h1 span { color: transparent; -webkit-text-stroke: 1.5px rgba(245,244,239,.88); }
	.hero-role { display: flex; align-items: center; gap: 1rem; margin: 1.7rem 0 2.4rem .2rem; }
	.role-mark { width: 1rem; height: 1rem; background: var(--red); flex: 0 0 auto; }
	.hero-role p { margin: 0; font-family: var(--display); font-size: clamp(1.8rem,4vw,3.3rem); letter-spacing: .05em; text-transform: uppercase; }
	.hero-role p span { color: var(--red); }
	.hero-bottom { display: flex; align-items: end; justify-content: space-between; gap: 2rem; }
	.scroll-cue { display: inline-flex; align-items: center; gap: .9rem; color: #efeeea; font-size: 1rem; font-weight: 700; letter-spacing: .1em; text-decoration: none; text-transform: uppercase; }
	.scroll-line { width: 3.8rem; height: 2px; background: var(--red); }
	.scroll-arrow { --arrow-rotate: 135deg; width: 1.2rem; height: 1.2rem; filter: brightness(0) invert(1); transform: rotate(var(--arrow-rotate)); transition: transform 160ms ease; }
	.scroll-cue:hover .scroll-arrow, .scroll-cue:focus-visible .scroll-arrow { transform: translateY(3px) rotate(var(--arrow-rotate)); }
	.hero-side-note { position: absolute; right: 1.5rem; bottom: 2rem; display: flex; gap: 1.4rem; transform: rotate(-90deg) translateX(100%); transform-origin: right bottom; color: rgba(255,255,255,.72); font-size: .96rem; font-weight: 600; letter-spacing: .14em; }
	.hero-index { position: absolute; top: 2rem; right: var(--gutter); color: var(--paper); font-size: 1.8rem; }
	.hero-index span { color: #a8a7a2; font-size: 1rem; }

	/* Shared section labels */
	.section-label { display:flex; align-items:center; gap:1rem; margin-bottom:1.8rem; }
	.label-index { color: var(--red); font-size: 2.2rem; line-height: .9; }
	.label-square { width: .85rem; height: .85rem; background: var(--red); flex:0 0 auto; }
	.label-text { color: #e8e6e0; font-size: .96rem; font-weight: 700; letter-spacing: .16em; text-transform: uppercase; }
	.section-label--light .label-text { color: #e8e6e0; }

	/* About (dark, coherent with site) */
	.about { padding-block: clamp(5.5rem,10vw,9.5rem); background: #141413; color: var(--paper); border-bottom: 1px solid rgba(255,255,255,.08); }
	.about-inner { display: grid; grid-template-columns: minmax(0,1fr) minmax(0,1.15fr); gap: clamp(3rem,6vw,6rem); align-items: center; }
	.about-photo { justify-self: stretch; padding-right: 1rem; }
	.photo-frame { position: relative; width: min(100%, 560px); aspect-ratio: 1; }
	.photo-frame img { display: block; width: 100%; height: 100%; object-fit: cover; filter: contrast(1.08) brightness(.96); background:#1d1d1b; }
	.photo-corner { position: absolute; right: -1rem; bottom: -1rem; width: 58%; height: 58%; border-right: 6px solid var(--red); border-bottom: 6px solid var(--red); pointer-events: none; }
	.photo-caption { display:flex; align-items:center; justify-content:center; gap:.8rem; margin: 1.4rem 0 0; color: #d8d6d0; font-size: .92rem; font-weight: 700; letter-spacing: .14em; text-align: center; }
	.caption-square { width:.55rem; height:.55rem; background:var(--red); flex:0 0 auto; }
	.about-copy h2 { max-width: 760px; margin: 0 0 .9rem; font-size: clamp(3.2rem,6.8vw,6.2rem); line-height: .86; }
	.about-role { margin: 0 0 1.8rem; color: #ff8b80; font-size: 1rem; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; }
	.bio, .journey { max-width: 46rem; margin:0 0 1rem; color: #dddbd5; font-size: clamp(1.02rem,1.35vw,1.14rem); line-height: 1.85; }
	.pending-copy { padding: 1rem 1.1rem; border-left: 4px solid var(--red); background: #1c1c1a; color: #e3e1dc; font-style: normal; }
	.tag-list { display: flex; flex-wrap: wrap; gap: .65rem; margin: 1.5rem 0; }
	.tag-list span { padding: .7rem .9rem; border: 1px solid rgba(255,255,255,.24); color: #f0eeea; font-size: .92rem; font-weight: 500; background:#1a1a19; }
	.tool-row { display: grid; grid-template-columns: 1fr; gap: .85rem; max-width: 44rem; margin: 1.7rem 0 .9rem; }
	.tool-row > span { color: #ff8b80; font-size: .96rem; font-weight: 800; letter-spacing: .12em; }

	.portfolio-section { padding-block: clamp(5.5rem,10vw,10rem); background: #10100f; border-top: 1px solid rgba(255,255,255,.08); }
	.category-block { padding: clamp(1.5rem,3.4vw,3rem); border: 1px solid rgba(255,255,255,.14); border-top: 3px solid var(--red); background: #161615; }
	.category-block + .category-block { margin-top: clamp(2.5rem,5vw,4rem); }
	.category-heading { display: flex; align-items: flex-end; justify-content: space-between; flex-wrap: wrap; gap: 1.2rem 1.5rem; margin-bottom: 2rem; padding-bottom: 1.4rem; border-bottom: 1px solid rgba(255,255,255,.18); }
	.category-title { display: flex; flex-direction: column; gap: .9rem; }
	.category-heading h3 { margin: 0; font-size: clamp(2.8rem,5.2vw,4.8rem); line-height: .9; }
	.category-link { align-self: flex-end; }
	.category-count { display:inline-flex; align-items:center; gap:.75rem; color: #d3d1cb; font-size: 1rem; font-weight: 700; letter-spacing: .14em; }
	.count-square { width:.65rem; height:.65rem; background:var(--red); flex:0 0 auto; }
	.project-grid { display: grid; grid-template-columns: repeat(4,minmax(0,1fr)); gap: clamp(1rem,2vw,1.8rem); }
	.empty-projects { display: flex; min-height: 10rem; align-items: center; gap: 1.2rem; padding: 1.8rem; border: 1px solid rgba(255,255,255,.22); background: #171716; color: #e7e5e0; }
	.empty-box { width:1.6rem; height:1.6rem; border:2px solid var(--red); flex:0 0 auto; }
	.empty-projects p { max-width: 34rem; margin: 0; font-size: 1rem; line-height: 1.75; }
	.all-portfolio { display: flex; justify-content: center; margin-top: 4.2rem; }
	.social-section { padding-block: clamp(5.5rem,10vw,9rem); }
	.publication-grid { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: clamp(1rem,2.4vw,1.6rem); }
	.social-section .all-portfolio { margin-top: 3.4rem; }
	.empty-editorial { display: grid; grid-template-columns: 1.1fr .9fr; align-items: center; gap: 3rem; padding: clamp(2rem,6vw,5rem); border: 1px solid rgba(255,255,255,.22); background: #151514; }
	.empty-editorial > p { margin: 0; font-size: clamp(3.2rem,8vw,7rem); line-height: .78; }
	.empty-editorial > p span { color: transparent; -webkit-text-stroke: 1px #c8c6bf; }
	.empty-note { display:flex; gap:1rem; align-items:flex-start; }
	.empty-editorial .empty-note p { max-width: 30rem; margin:0; color: #e3e1db; font-size: 1.02rem; line-height: 1.8; }
	.resources-section { padding-block: clamp(5.5rem,9vw,8rem); background: #181817; border-block: 1px solid rgba(255,255,255,.08); }
	.resources-section .all-portfolio { margin-top: 3.4rem; }
	.resource-grid { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 1.1rem; }
	.resource-empty { display: flex; min-height: 12rem; align-items: center; gap: clamp(1rem,5vw,5rem); padding: 2.2rem; border: 1px solid rgba(255,255,255,.22); background:#141413; }
	.resource-number { color: var(--red); font-size: clamp(2.4rem,6vw,5rem); }
	.resource-empty p { margin: 0; font-size: clamp(1.25rem,2.2vw,1.9rem); font-weight: 600; line-height: 1.35; }
	.resource-empty p span { display:block; margin-top:.45rem; color: #d2d0ca; font-size: 1rem; font-weight: 400; line-height:1.7; }
	.contact-section { display: grid; grid-template-columns: minmax(0,.9fr) minmax(0,1.1fr); gap: clamp(2.5rem,8vw,8rem); padding-block: clamp(5.5rem,10vw,9rem); }
	.contact-intro h2 { margin: 0 0 1rem; font-size: clamp(4rem,8.5vw,8rem); line-height: .77; }
	.contact-intro h2 span { color: transparent; -webkit-text-stroke: 1px white; }
	.contact-intro > p { max-width: 28rem; margin: 1.5rem 0 2rem; color: #dddbd5; font-size: 1.05rem; line-height: 1.8; }
	.contact-form { display: flex; flex-direction: column; gap: 1.25rem; }
	.contact-form label { display: flex; flex-direction: column; gap: .6rem; color: #f0eeea; font-size: .96rem; font-weight: 700; letter-spacing: .01em; }
	.field-row { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 1rem; }
	.contact-form input:not([type=checkbox]), .contact-form textarea { width: 100%; min-height: 3.4rem; padding: .9rem 1rem; border: 1px solid #6f6d67; border-radius: 0; background: #181817; color: white; font-size: 1rem; outline-offset: 3px; }
	.contact-form textarea { min-height: 10rem; resize: vertical; line-height: 1.7; }
	.contact-form input:focus, .contact-form textarea:focus { border-color: var(--red); }
	.privacy-check { display: grid !important; grid-template-columns: 1.2rem 1fr; align-items: start; gap: .85rem !important; color: #dddbd5 !important; font-size: .96rem !important; font-weight: 400 !important; line-height: 1.7; }
	.privacy-check input { width: 1.2rem; height: 1.2rem; margin: .2rem 0 0; accent-color: var(--red); }
	.privacy-check a { color: white; text-decoration-thickness: 1px; text-underline-offset: 3px; }
	.contact-form .button { align-self: flex-start; cursor: pointer; }
	.contact-form .button:disabled { border-color: #555; background: #555; cursor: not-allowed; }
	.turnstile { min-height: 4.2rem; }
	.privacy-pending { margin: 0; padding: 1rem; border-left: 4px solid #d59b56; background: rgba(213,155,86,.12); color: #eadbc6; font-size: .95rem; line-height: 1.7; }
	.form-note { margin: -.35rem 0 0; color: #c7c5bf; font-size: 1rem; line-height: 1.6; }
	.honeypot { position: absolute; left: -10000px; width: 1px; height: 1px; overflow: hidden; }
	.form-feedback { padding: 1rem 1.1rem; border-left: 4px solid; font-size: 1rem; line-height: 1.6; }
	.success { border-color: #7ebd8d; background: rgba(126,189,141,.12); }
	.error { border-color: var(--red); background: rgba(211,59,45,.12); }
	.site-footer { border-top: 1px solid rgba(255,255,255,.18); background: #090909; }
	.footer-top { display: flex; min-height: 10rem; align-items: center; justify-content: space-between; gap: 2rem; padding-block: 1.5rem; }
	.footer-brand { font-size: clamp(2.8rem,5vw,4.6rem); line-height: .9; text-decoration: none; }
	.footer-profession { color: #f0eeea; font-size: 1rem; font-weight: 600; line-height: 1.6; }
	.footer-profession span { color: #c9c7c1; font-size: .96rem; font-weight: 400; }
	.footer-bottom { display: flex; min-height: 4.5rem; align-items: center; justify-content: space-between; gap: 1rem; border-top: 1px solid rgba(255,255,255,.12); color: #d0ceca; font-size: .92rem; }
	.footer-bottom p { margin: 0; }
	.footer-bottom nav { display: flex; gap: 1.2rem; flex-wrap: wrap; }
	.footer-bottom a { display:inline-flex; align-items:center; gap:.45rem; color: #e7e5e0; text-decoration: none; }
	.footer-bottom a:hover { color: white; }
	.footer-contact { color: #d0ceca !important; }

	@media (max-width: 1120px) {
		.main-nav { gap: 1rem; }
		.main-nav a { font-size: .92rem; }
		.project-grid { grid-template-columns: repeat(2,minmax(0,1fr)); }
		.publication-grid, .resource-grid { grid-template-columns: repeat(2,minmax(0,1fr)); }
	}
	@media (max-width: 900px) {
		.header-inner { gap: .9rem; }
		.header-cta { display: none; }
		.main-nav { position: absolute; top: calc(100% + 1px); right: 0; left: 0; display: none; max-height: calc(100svh - 5.6rem); flex-direction: column; align-items: stretch; gap: 0; overflow-y: auto; padding: 1rem var(--gutter) 0; border-bottom: 1px solid rgba(255,255,255,.16); background: #0c0c0b; box-shadow: 0 24px 40px rgba(0,0,0,.45); counter-reset: nav; }
		:global(body.nav-open) .main-nav { display: flex; }
		.main-nav a { display: flex; align-items: center; gap: 1rem; padding: 1.05rem .2rem; border-bottom: 1px solid rgba(255,255,255,.09); font-family: var(--display); font-size: clamp(1.7rem,6vw,2.1rem); font-weight: 400; letter-spacing: .05em; line-height: 1; text-transform: uppercase; transition: color 160ms ease, padding-left 160ms ease; }
		.main-nav a:not(.nav-contact)::before { width: 1.9rem; flex: 0 0 auto; color: var(--red); content: '0' counter(nav); counter-increment: nav; font-family: var(--body); font-size: .78rem; font-weight: 800; letter-spacing: .12em; }
		.main-nav a:hover, .main-nav a:focus-visible { padding-left: .55rem; border-bottom-color: rgba(255,255,255,.14); color: white; }
		.main-nav a:last-child { border-bottom: 0; }
		.main-nav a.nav-contact { margin-inline: calc(var(--gutter) * -1); padding: 1.05rem var(--gutter); }
		.nav-contact { display: flex; border: 1px solid var(--red); background: var(--red); color: white; font-family: var(--body); font-size: .95rem; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; }
		.nav-contact::before { content: none; }
		.main-nav a.nav-contact:hover, .main-nav a.nav-contact:focus-visible { background: #e24a3d; border-color: #e24a3d; }
		.main-nav a.nav-contact .icon-inline { transition: transform 220ms ease; }
		.main-nav a.nav-contact:hover .icon-inline, .main-nav a.nav-contact:focus-visible .icon-inline { transform: translate(4px, -4px); }
		.menu-toggle { display: inline-grid; margin-left: auto; }
		.hero { min-height: auto; }
		.hero-overlay { background: linear-gradient(180deg, rgba(10,10,9,.62) 0%, rgba(10,10,9,.72) 30%, rgba(10,10,9,.92) 100%); }
		.hero-bottom { align-items: flex-start; flex-direction: column; }
		.hero-side-note { display: none; }
		.about-inner, .contact-section { grid-template-columns: 1fr; }
		.about-inner { gap: 1rem; }
		.about-photo { justify-self: start; }
		.photo-frame { width: min(480px, calc(100vw - 2 * var(--gutter) - 1rem)); }
		.photo-caption { margin-top: 2.8rem; justify-content:flex-start; }
		.tool-row { margin: 1.2rem 0 .5rem; }
		.about-copy .text-link { margin-top: .2rem; }
		.footer-top { flex-wrap: wrap; justify-content: flex-start; }
		.footer-top :global(nav) { width: 100%; }
		.footer-bottom { flex-wrap: wrap; padding-block: 1.1rem; }
		.footer-bottom nav { gap: 1.4rem; }
		.footer-bottom a { min-height: 2.75rem; padding-block: .45rem; }
	}
	@media (max-width: 640px) {
		.brand-wordmark { font-size: 1.7rem; }
		.brand-mark { width: 2.8rem; height: 2.8rem; }
		.hero-content { padding-top: 3rem; padding-bottom: 3.2rem; }
		.hero-kicker { font-size: .9rem; letter-spacing: .12em; gap: .75rem; align-items:flex-start; }
		.hero-overline { margin-top: 1.8rem; margin-bottom: 1rem; }
		.hero h1 { font-size: clamp(4.8rem, 20vw, 7.4rem); line-height: .76; }
		.hero-role p { font-size: clamp(1.7rem, 8.5vw, 2.5rem); }
		.hero-index { top: 1.2rem; font-size: 1.4rem; }
		.section-label { margin-bottom: 1.4rem; }
		.about-copy h2 { font-size: clamp(3rem, 14vw, 4.8rem); }
		.project-grid, .publication-grid, .resource-grid, .field-row { grid-template-columns: 1fr; }
		.footer-brand { font-size: clamp(3rem, 13.5vw, 4.2rem); }
		.empty-editorial { grid-template-columns: 1fr; gap: 1.5rem; }
		.contact-form .button, .all-portfolio .button { width: 100%; }
		.footer-bottom { align-items: flex-start; flex-direction: column; }
	}
</style>
