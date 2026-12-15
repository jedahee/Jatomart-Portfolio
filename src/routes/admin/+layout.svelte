<script lang="ts">
	import { page } from '$app/state';
	import type { LayoutData } from './$types';

	let { data, children }: { data: LayoutData; children: import('svelte').Snippet } = $props();
	let menuOpen = $state(false);

	const sections = [
		{ label: 'Home', href: '/admin', mark: '01' },
		{ label: 'Projects', href: '/admin/proyectos', mark: '02' },
		{ label: 'Posts', href: '/admin/publicaciones', mark: '03' },
		{ label: 'Resources', href: '/admin/recursos', mark: '04' },
		{ label: 'Private area', href: '/admin/privados', mark: '05' },
		{ label: 'About me', href: '/admin/sobre-mi', mark: '06' },
		{ label: 'Social media', href: '/admin/redes', mark: '07' },
		{ label: 'Contact', href: '/admin/contacto', mark: '08' },
		{ label: 'Settings', href: '/admin/configuracion', mark: '09' }
	];

	function isActive(href: string): boolean {
		const { pathname } = page.url;
		if (href === '/admin') return pathname === '/admin';
		return pathname.startsWith(href);
	}

	// The password reset screen needs an admin session but is shown full-screen, like sign in.
	const bare = $derived(page.url.pathname === '/admin/restablecer');
</script>

{#if data.isAdmin && !bare}
	<div class="admin-app">
		<aside class="sidebar" class:menu-open={menuOpen}>
			<div class="sidebar-head">
				<a href="/" class="admin-brand" aria-label="Back to the public site">
					<span class="admin-brand-mark" aria-hidden="true"><img src="/images/logo-ja.png" alt="" width="256" height="256" /></span>
					<span class="admin-brand-text">JATOMART <small>3D ARTIST &amp; RIGGER</small></span>
				</a>
				<button class="nav-toggle" type="button" aria-expanded={menuOpen} aria-controls="admin-nav" onclick={() => (menuOpen = !menuOpen)}>
					<span>Menu</span><span class="nav-toggle-mark" aria-hidden="true">{menuOpen ? '×' : '☰'}</span>
				</button>
			</div>
			<p class="menu-caption">CONTENT MANAGEMENT</p>
			<nav id="admin-nav" aria-label="Administration">
				{#each sections as section}
					<a
						href={section.href}
						class:active={isActive(section.href)}
						aria-current={isActive(section.href) ? 'page' : undefined}
						onclick={() => (menuOpen = false)}
					>
						<span>{section.mark}</span>{section.label}
					</a>
				{/each}
			</nav>
			<div class="sidebar-bottom">
				<span class="status-dot"></span>
				<div><strong>{data.userName}</strong><small>Private session</small></div>
			</div>
		</aside>
		<div class="admin-main">
			<header class="admin-topbar">
				<a class="topbar-open" href="/" target="_blank" rel="noopener noreferrer">Open site <img class="icon-inline" src="/icons/arrow-up-right.svg" alt="" width="18" height="18" /></a>
				<form method="POST" action="/admin/logout"><button class="topbar-signout" type="submit">Sign out <svg class="icon-inline" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg></button></form>
			</header>
			<main class="admin-content">{@render children()}</main>
		</div>
	</div>
{:else}
	<div class="login-frame">{@render children()}</div>
{/if}

<style>
	.admin-app { display: grid; min-height: 100vh; grid-template-columns: 290px minmax(0,1fr); background: #efeeea; color: #171716; }
	.sidebar { position: sticky; top: 0; display: flex; height: 100vh; flex-direction: column; padding: 1.4rem 1rem 1rem; background: #111110; color: #eeede9; overflow-y: auto; }
	.sidebar-head { display: flex; align-items: center; gap: .6rem; padding-bottom: 1.1rem; border-bottom: 1px solid rgba(255,255,255,.16); }
	.admin-brand { display: flex; flex: 1; align-items: center; gap: .9rem; padding: .4rem .45rem; text-decoration: none; }
	.admin-brand-mark { display:grid; width:3.2rem; height:3.2rem; place-items:center; border:1px solid rgba(255,255,255,.24); background:#191918; }
	.admin-brand-mark img { display:block; width:72%; height:72%; object-fit:contain; }
	.admin-brand-text { font-size: .95rem; font-weight: 800; letter-spacing: .14em; line-height: 1.2; }
	.admin-brand small { display: block; margin-top: .35rem; color: #c5c3be; font-size: .94rem; font-weight: 600; letter-spacing: .13em; }
	.nav-toggle { display: none; align-items: center; gap: .5rem; min-height: 2.75rem; padding: 0 .75rem; border: 1px solid rgba(255,255,255,.26); background: #1c1c1a; color: #eeede9; font: inherit; font-size: .82rem; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; cursor: pointer; }
	.nav-toggle-mark { font-size: 1.1rem; line-height: 1; }
	.nav-toggle:hover { border-color: var(--red); }
	.menu-caption { margin: 1.5rem .65rem .7rem; color: #c2c0ba; font-size: .98rem; font-weight: 800; letter-spacing: .16em; }
	.sidebar nav { display: flex; flex-direction: column; gap: .25rem; }
	.sidebar nav a { display: flex; min-height: 3rem; align-items: center; gap: .9rem; padding: .7rem .8rem; color: #e3e1dc; font-size: 1rem; font-weight: 500; text-decoration: none; transition: background 140ms ease, color 140ms ease; }
	.sidebar nav a > span { min-width: 1.8rem; color: #a8a7a2; font-family: var(--display); font-size: 1.1rem; line-height: 1; }
	.sidebar nav a:hover, .sidebar nav a.active { background: #242422; color: white; }
	.sidebar nav a.active { box-shadow: inset 4px 0 var(--red); }
	.sidebar nav a.active > span { color: #ff8b80; }
	.sidebar-bottom { display: flex; align-items: center; gap: .75rem; margin-top: auto; padding: 1.2rem .5rem .3rem; border-top: 1px solid rgba(255,255,255,.16); }
	.status-dot { width: .65rem; height: .65rem; border-radius: 50%; background: #72b586; }
	.sidebar-bottom strong, .sidebar-bottom small { display: block; max-width: 210px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.sidebar-bottom strong { font-size: .92rem; }
	.sidebar-bottom small { margin-top: .2rem; color: #c2c0ba; font-size: 1rem; }
	.admin-main { min-width: 0; }
	.admin-topbar { display: flex; min-height: 4.8rem; align-items: center; justify-content: flex-end; gap: .8rem; padding: .8rem clamp(1.2rem,4vw,3.8rem); border-bottom: 1px solid #d0cec8; background: #f8f7f4; }
	.topbar-open { display:inline-flex; align-items:center; gap:.55rem; min-height:2.7rem; padding:0 1rem; border:1px solid #252523; background:#252523; color:#f6f5f2; font-size:.88rem; font-weight:700; letter-spacing:.04em; text-decoration:none; transition:background 140ms ease,border-color 140ms ease,color 140ms ease; }
	.topbar-open:hover { background:var(--red-dark); border-color:var(--red-dark); color:#fff; }
	.topbar-open .icon-inline { filter:brightness(0) invert(1); }
	.topbar-signout { display:inline-flex; align-items:center; gap:.55rem; min-height:2.7rem; padding:0 .9rem; border:0; background:none; color:#5a5955; font:700 .9rem/1 var(--body); text-decoration:none; cursor:pointer; }
	.topbar-signout:hover { color:var(--red-dark); }
	.icon-inline { width: 1.1rem; height: 1.1rem; flex: 0 0 auto; }
	.admin-content { max-width: 1600px; margin: auto; padding: clamp(1.5rem,4vw,3.5rem); }
	.login-frame { min-height: 100vh; background: #111110; }

	/* Shared row buttons (Edit, Delete, Open…) used by every admin list. */
	.admin-content :global(.row-actions) { display: flex; flex-wrap: wrap; align-items: center; gap: .45rem; }
	.admin-content :global(.row-actions form) { display: inline-flex; margin: 0; }
	.admin-content :global(.row-action) { display: inline-flex; min-height: 2.3rem; align-items: center; justify-content: center; gap: .4rem; padding: 0 .8rem; border: 1px solid #cccbc5; border-radius: 0; background: #fff; color: #33322f; font: 700 .86rem/1 var(--body); letter-spacing: .02em; text-decoration: none; white-space: nowrap; cursor: pointer; transition: border-color 140ms ease, background 140ms ease, color 140ms ease; }
	.admin-content :global(.row-action:hover) { border-color: #252523; color: #111; }
	.admin-content :global(.row-action img) { width: .95rem; height: .95rem; }
	.admin-content :global(.row-action--icon) { min-width: 2.3rem; padding: 0; font-size: 1rem; }
	.admin-content :global(.row-action--danger) { border-color: #e3c8c4; background: #fdf6f5; color: #a2382d; }
	.admin-content :global(.row-action--danger:hover) { border-color: #a2382d; background: #a2382d; color: #fff; }
	.admin-content :global(.row-action--accent) { border-color: #e3c8c4; color: var(--red-dark); }
	/* Fields rejected by validation stay red until the visitor edits them or sends the form again. */
	.admin-content :global([aria-invalid='true']) { border-color: #c0392b !important; background-color: #fdf3f2 !important; box-shadow: inset 3px 0 0 #c0392b; }
	.admin-content :global(label:has([aria-invalid='true'])) { color: #a2382d !important; }
	@media (max-width: 980px) {
		.admin-app { grid-template-columns: 240px minmax(0,1fr); }
		.sidebar nav a { font-size: .94rem; padding-inline: .65rem; }
	}
	@media (max-width: 760px) {
		.admin-app { display: block; }
		.sidebar { position: relative; z-index: 4; height: auto; padding: 1rem; }
		.sidebar-head { padding-bottom: .8rem; }
		.admin-brand { padding: .2rem; }
		.nav-toggle { display: inline-flex; }
		.sidebar:not(.menu-open) .menu-caption,
		.sidebar:not(.menu-open) nav { display: none; }
		.sidebar.menu-open .menu-caption { margin: 1rem .2rem .5rem; }
		.sidebar nav { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: .35rem .5rem; }
		.sidebar nav a { min-height: 2.8rem; }
		.sidebar-bottom { display: none; }
		.admin-content { padding: 1.25rem 1rem 2rem; }
		.admin-topbar { justify-content: space-between; padding-block: .6rem; }
		.admin-topbar a, .admin-topbar button { min-height: 2.75rem; }
		.admin-content :global(input:not([type='checkbox']):not([type='radio']):not([type='file'])),
		.admin-content :global(select),
		.admin-content :global(textarea) { font-size: 16px !important; }
		.admin-content :global(.back),
		.admin-content :global(.heading a:not(.button)),
		.admin-content :global(.tabs a) { display: inline-flex; min-height: 2.5rem; align-items: center; }
		.admin-content :global(.row-action) { min-height: 2.6rem; padding-inline: .9rem; }
		.admin-content :global(.row-action--icon) { min-width: 2.6rem; padding-inline: 0; }
		.admin-content :global(.copy h2) { font-size: .95rem; }
		.admin-content :global(.copy p) { font-size: .86rem; }
	}
	@media (max-width: 520px) {
		.sidebar { padding: .9rem .8rem; }
		.sidebar nav { gap: .3rem .4rem; }
		.sidebar nav a { padding-inline: .5rem; font-size: .86rem; }
		.admin-topbar { justify-content: space-between; flex-wrap: wrap; }
	}
</style>
