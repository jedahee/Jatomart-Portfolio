<script lang="ts">
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();

	const statItems = $derived([
		{ label: 'Published projects', value: data.stats.publishedProjects, href: '/admin/proyectos', mark: 'PR' },
		{ label: 'In draft', value: data.stats.draftProjects, href: '/admin/proyectos?estado=draft', mark: 'DR' },
		{ label: 'Posts', value: data.stats.publications, href: '/admin/publicaciones', mark: 'RD' },
		{ label: 'Resources', value: data.stats.resources, href: '/admin/recursos', mark: 'RS' },
		{ label: 'Private area', value: data.stats.privateProjects, href: '/admin/privados', mark: 'PV' }
	]);

	function formatDate(value: string) {
		return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short' }).format(new Date(value));
	}
</script>

<svelte:head>
	<title>Overview — Admin</title>
	<meta name="robots" content="noindex,nofollow" />
</svelte:head>

<div class="page-heading">
	<div><span class="eyebrow">01 / Private dashboard</span><h1 class="display">Overview</h1><p>Your portfolio at a glance.</p></div>
</div>

<section class="stats" aria-label="Portfolio statistics">
	{#each statItems as item}
		<a class="stat" href={item.href}>
			<span class="stat-mark display">{item.mark}</span>
			<strong>{item.value}</strong>
			<span>{item.label}</span>
			<span class="stat-arrow" aria-hidden="true"><img src="/icons/arrow-up-right.svg" alt="" width="16" height="16" /></span>
		</a>
	{/each}
</section>

<section class="quick-section">
	<div class="section-title"><h2 class="display">Create content</h2><span>QUICK ACCESS</span></div>
	<div class="quick-grid">
		<a href="/admin/proyectos/nuevo"><span class="plus"><img src="/icons/plus.svg" alt="" width="18" height="18" /></span><span><strong>New project</strong><small>Rigging, modeling or another category</small></span><b><img src="/icons/arrow-up-right.svg" alt="" width="16" height="16" /></b></a>
		<a href="/admin/publicaciones/nueva"><span class="plus"><img src="/icons/plus.svg" alt="" width="18" height="18" /></span><span><strong>New post</strong><small>Social URL or manual entry</small></span><b><img src="/icons/arrow-up-right.svg" alt="" width="16" height="16" /></b></a>
		<a href="/admin/recursos/nuevo"><span class="plus"><img src="/icons/plus.svg" alt="" width="18" height="18" /></span><span><strong>New resource</strong><small>Tutorial, download or link</small></span><b><img src="/icons/arrow-up-right.svg" alt="" width="16" height="16" /></b></a>
		<a href="/admin/sobre-mi"><span class="plus"><img src="/icons/plus.svg" alt="" width="18" height="18" /></span><span><strong>Edit profile</strong><small>Bio, specialties and tools</small></span><b><img src="/icons/arrow-up-right.svg" alt="" width="16" height="16" /></b></a>
	</div>
</section>

<div class="activity-grid">
	<section class="activity-panel">
		<div class="section-title"><h2 class="display">Recent activity</h2><a href="/admin/proyectos">View projects <img src="/icons/arrow-up-right.svg" alt="" width="16" height="16" class="icon-inline" /></a></div>
		{#if data.recentProjects.length}
			<ul class="recent-list">
				{#each data.recentProjects as project}
					<li>
						<a href={`/admin/proyectos/${project.id}`}>
							<span class="project-mark display">JT</span>
							<span class="recent-name"><strong>{project.title}</strong><small>{project.visibility === 'public' ? 'Public' : project.visibility === 'protected' ? 'Protected' : 'Admin only'}</small></span>
							<span class:published={project.status === 'published'} class="state">{project.status === 'published' ? 'Published' : project.status === 'draft' ? 'Draft' : 'Archived'}</span>
							<time>{formatDate(project.updated_at)}</time>
						</a>
					</li>
				{/each}
			</ul>
		{:else}
			<div class="empty-state"><p>No projects yet. Start by adding one.</p><a class="text-action" href="/admin/proyectos/nuevo">Create project <img src="/icons/arrow-up-right.svg" alt="" width="16" height="16" class="icon-inline" /></a></div>
		{/if}
	</section>

	<section class="activity-panel">
		<div class="section-title"><h2 class="display">Messages</h2><a href="/admin/contacto">Open inbox <img src="/icons/arrow-up-right.svg" alt="" width="16" height="16" class="icon-inline" /></a></div>
		{#if data.recentMessages.length}
			<ul class="message-list">
				{#each data.recentMessages as message}
					<li><a href="/admin/contacto"><span class:unread={!message.read_at} class="message-dot"></span><span><strong>{message.subject}</strong><small>{message.name}<span class="token-sep" aria-hidden="true"></span>{formatDate(message.created_at)}</small></span></a></li>
				{/each}
			</ul>
		{:else}
			<div class="empty-state"><p>The contact inbox is empty.</p><a class="text-action" href="/admin/contacto">View inbox <img src="/icons/arrow-up-right.svg" alt="" width="16" height="16" class="icon-inline" /></a></div>
		{/if}
		<div class="privacy-note"><span>i</span><p>Private content is only visible after signing in. Keep your credentials safe.</p></div>
	</section>
</div>

<style>
	.page-heading { display: flex; align-items: end; justify-content: space-between; gap: 1.5rem; margin-bottom: 2rem; }
	.eyebrow { color: #777671; font-size: 1rem; font-weight: 700; letter-spacing: .14em; }
	h1 { margin: .4rem 0 .1rem; font-size: clamp(3rem,6vw,5rem); line-height: .85; }
	.page-heading p { margin: .65rem 0 0; color: #5f5e59; font-size: 1rem; line-height:1.7; }
	.stats { display: grid; grid-template-columns: repeat(5,minmax(0,1fr)); gap: .9rem; }
	.stat { position: relative; display: flex; min-height: 10.5rem; flex-direction: column; justify-content: end; padding: 1.2rem; border: 1px solid #cfcfca; background: #fbfaf7; color: #171716; text-decoration: none; transition: border-color 150ms ease, transform 150ms ease; }
	.stat:hover { transform: translateY(-2px); border-color: var(--red); }
	.stat-mark { position: absolute; top: .8rem; right: .9rem; color: #b9b8b2; font-size: 1.5rem; }
	.stat strong { font-family: var(--display); font-size: 3.4rem; font-weight: 400; line-height: .9; }
	.stat > span:nth-last-child(2) { margin-top: .6rem; padding-right: 1.4rem; color: #4f4e4a; font-size: .92rem; line-height:1.4; }
	.stat-arrow { position: absolute; right: .9rem; bottom: .9rem; display: grid; opacity: .45; transition: opacity 150ms ease, transform 150ms ease; }
	.stat-arrow img { width: 1rem; height: 1rem; }
	.stat:hover .stat-arrow { opacity: 1; transform: translate(2px,-2px); }
	.quick-section { margin-top: 2.5rem; }
	.section-title { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .5rem 1rem; margin-bottom: .85rem; }
	.section-title h2 { margin: 0; font-size: 2.2rem; font-weight: 400; line-height: 1; }
	.section-title > span { color: #666560; font-size: 1rem; font-weight: 700; letter-spacing: .15em; }
	.section-title > a { white-space: nowrap; display:inline-flex; align-items:center; gap:.45rem; color: #4f4e4a; font-size: .92rem; font-weight:600; text-decoration: none; }
	.quick-grid { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: .7rem; }
	.quick-grid > a { display: flex; min-height: 5.8rem; align-items: center; gap: 1rem; padding: 1rem 1.1rem; border: 1px solid #cfcfca; background: #fbfaf7; color: #171716; text-decoration: none; transition: border-color 150ms ease; }
	.quick-grid > a:hover { border-color: var(--red); }
	.plus { display: grid; width: 2.6rem; height: 2.6rem; flex: 0 0 auto; place-items: center; background: var(--red); color: white; }
	.plus img { width:1.2rem; height:1.2rem; filter:brightness(0) invert(1); }
	.quick-grid strong, .quick-grid small { display: block; }
	.quick-grid strong { font-size: 1rem; }
	.quick-grid small { margin-top: .25rem; color: #5f5e59; font-size: 1rem; line-height:1.5; }
	.quick-grid b { margin-left: auto; display:grid; place-items:center; }
	.quick-grid b img,.section-title img,.text-action img { width:1rem; height:1rem; }
	.activity-grid { display: grid; grid-template-columns: minmax(0,1.1fr) minmax(280px,.9fr); gap: 1rem; margin-top: 2.3rem; }
	.activity-panel { min-width: 0; padding: 1.2rem; border: 1px solid #d5d4ce; background: #faf9f6; }
	.recent-list, .message-list { margin: 0; padding: 0; list-style: none; }
	.recent-list li { border-top: 1px solid #e5e4df; }
	.recent-list li > a { display: grid; grid-template-columns: 2.3rem minmax(0,1fr) auto auto; align-items: center; gap: .7rem; padding: .75rem 0; color: #222; text-decoration: none; }
	.project-mark { display: grid; width: 2rem; height: 2rem; place-items: center; background: #252523; color: white; font-size: 1rem; }
	.recent-name strong, .recent-name small, .message-list strong, .message-list small { display: block; }
	.recent-name strong, .message-list strong { overflow: hidden; font-size: .98rem; text-overflow: ellipsis; white-space: nowrap; }
	.recent-name small, .message-list small { margin-top: .28rem; color: #5f5e59; font-size: 1rem; }
	.state { padding: .3rem .5rem; white-space: nowrap; background: #e7e6e1; color: #5f5e59; font-size: .98rem; font-weight:700; }
	.state.published { background: #e2efe5; color: #3e724a; }
	.state { font-size: .86rem; }
	time { color: #666560; font-size: .94rem; text-align: right; white-space: nowrap; }
	.message-list li { border-top: 1px solid #e5e4df; }
	.message-list li a { display: flex; align-items: center; gap: .65rem; padding: .8rem 0; color: #222; text-decoration: none; }
	.message-list li a > span:last-child { min-width: 0; }
	.message-dot { width: .45rem; height: .45rem; flex: 0 0 auto; border-radius: 50%; background: #c7c6c1; }
	.message-dot.unread { background: var(--red); }
	.empty-state { padding: 1rem 0; color: #5f5e59; font-size: 1rem; line-height:1.7; }
	.text-action { display:inline-flex; align-items:center; gap:.45rem; color: #252523; font-size: .94rem; font-weight: 700; text-decoration: none; }
	.privacy-note { display: flex; gap: .75rem; margin-top: 1.2rem; padding: 1rem; background: #eeede9; }
	.privacy-note > span { display: grid; width: 1.5rem; height: 1.5rem; flex: 0 0 auto; place-items: center; border: 1px solid #8f8d88; color: #444340; font-size: 1rem; font-weight:700; }
	.privacy-note p { margin: 0; color: #4f4e4a; font-size: .92rem; line-height: 1.7; }
	@media (max-width: 1000px) { .stats { grid-template-columns: repeat(3,minmax(0,1fr)); } }
	@media (max-width: 700px) {
		.page-heading { align-items: start; flex-direction: column; }
		.stats { grid-template-columns: repeat(2,minmax(0,1fr)); }
		.activity-grid { grid-template-columns: 1fr; }
	}
	@media (max-width: 470px) {
		.quick-grid { grid-template-columns: 1fr; }
		.recent-list li > a { grid-template-columns: 2rem minmax(0,1fr) auto; }
		.recent-list time { display: none; }
	}
</style>
