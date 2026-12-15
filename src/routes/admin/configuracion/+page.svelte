<script lang="ts">
	import type { ActionData, PageData } from './$types';
	let { data, form }: { data: PageData; form: ActionData } = $props();
	const groupNames: Record<string, string> = { project: 'Projects', publication: 'Posts', resource: 'Resources' };
</script>
<svelte:head><title>Settings — Admin</title><meta name="robots" content="noindex,nofollow" /></svelte:head>
<div class="heading"><span class="eyebrow">09 / System</span><h1 class="display">Settings</h1><p>Site metadata, legal texts and manageable categories.</p></div>
{#if form?.error}<p class="error" role="alert">{form.error}</p>{/if}
{#if form?.success}<p class="success" role="status">{form.success}</p>{/if}
<section class="panel">
	<div class="panel-heading"><span>01</span><h2 class="display">Site SEO and privacy</h2></div>
	<form method="POST" action="?/save_settings">
		<label>Site title<input name="site_title" required minlength="2" maxlength="120" value={data.settings?.site_title ?? 'JATOMART — 3D Artist & Rigger'} /></label>
		<label>SEO description<textarea name="site_description" required minlength="20" maxlength="320" rows="3">{data.settings?.site_description ?? ''}</textarea><small>Used by search engines and link previews when the portfolio is shared.</small></label>
		<div class="legal-warning"><strong>No legal content is invented.</strong><span>Complete these texts with real, reviewed information before enabling the contact form. While empty, the pages show a pending state and the form stays disabled.</span></div>
		<label>Privacy policy<textarea name="privacy_policy_text" rows="9" maxlength="30000" placeholder="Add the exact legal text; it will be shown at /privacidad.">{data.settings?.privacy_policy_text ?? ''}</textarea></label>
		<label>Legal notice<textarea name="legal_notice_text" rows="7" maxlength="30000" placeholder="Add the real legal details; they will be shown at /aviso-legal.">{data.settings?.legal_notice_text ?? ''}</textarea></label>
		<button class="save" type="submit">Save settings</button>
	</form>
</section>

<section class="panel categories">
	<div class="panel-heading"><span>02</span><h2 class="display">Content categories</h2></div>
	<p class="intro">Create categories without touching code. Disabled categories are hidden from forms and public listings, but historical content is kept.</p>
	<form class="new-category" method="POST" action="?/create_category">
		<label>Name<input name="name" required minlength="2" maxlength="60" placeholder="E.g.: Animation" /></label>
		<label>Type<select name="content_type"><option value="project">Project</option><option value="publication">Post</option><option value="resource">Resource</option></select></label>
		<label>Slug (optional)<input name="slug" maxlength="80" placeholder="Generated from the name" /></label>
		<button type="submit">Create category</button>
	</form>
	<div class="category-list">
		{#each data.categories as category}
			<form class="category-row" method="POST" action="?/update_category">
				<input type="hidden" name="id" value={category.id} />
				<span class="group">{groupNames[category.content_type]}</span>
				<label class="sr-only" for={`cat-name-${category.id}`}>Name</label><input id={`cat-name-${category.id}`} name="name" value={category.name} required maxlength="60" />
				<label class="sr-only" for={`cat-slug-${category.id}`}>Short URL</label><input id={`cat-slug-${category.id}`} name="slug" value={category.slug} required maxlength="80" />
				<label class="active"><input type="checkbox" name="is_active" checked={category.is_active} /> Active</label>
				<button type="submit">Save</button>
			</form>
		{:else}<p class="empty">No categories.</p>{/each}
	</div>
</section>

<style>
	.heading{margin-bottom:1.5rem}.eyebrow{color:#777671;font-size:1rem;font-weight:700;letter-spacing:.14em}h1{margin:.4rem 0 .1rem;font-size:clamp(3rem,6vw,5rem);line-height:.85}.heading>p{margin:.65rem 0 0;color:#71706b;font-size:1rem}.panel{margin-bottom:1rem;padding:clamp(1rem,2.4vw,1.5rem);border:1px solid #d5d4ce;background:#faf9f6}.panel-heading{display:flex;align-items:center;gap:.6rem;margin-bottom:1rem}.panel-heading span{color:var(--red);font-family:var(--display);font-size:1.5rem}.panel-heading h2{margin:0;font-size:2rem;font-weight:400;line-height:1}.panel form:not(.category-row){display:flex;flex-direction:column;gap:.9rem}.panel label{display:flex;flex-direction:column;gap:.35rem;color:#333;font-size:.96rem;font-weight:700}.panel label small{color:#777671;font-size:.88rem;font-weight:400}.panel input:not([type=checkbox]),.panel textarea,.panel select{width:100%;min-height:2.7rem;padding:.6rem .7rem;border:1px solid #cccbc5;background:#fff;color:#222;font:400 1rem var(--body)}.panel textarea{resize:vertical}.save,.new-category button,.category-row>button{min-height:2.65rem;padding:0 1rem;border:0;background:#252523;color:white;font-size:.92rem;font-weight:700;text-transform:uppercase;cursor:pointer}.save{align-self:flex-start;background:var(--red)}.new-category button{align-self:end}.legal-warning{display:flex;gap:.7rem;padding:.8rem;border-left:3px solid #d59b56;background:#f3ede3;color:#686056;font-size:.92rem;line-height:1.55}.legal-warning strong{color:#3c3832;white-space:nowrap}.intro{color:#777671;font-size:.98rem;line-height:1.6}.new-category{display:grid!important;grid-template-columns:1fr 1fr 1fr auto;align-items:end;gap:.6rem!important;padding:1rem;background:#efeee9}.new-category label{margin:0!important}.category-list{margin-top:1rem;border:1px solid #e0dfd9}.category-row{display:grid;grid-template-columns:8rem minmax(100px,1fr) minmax(100px,1fr) auto auto;gap:.55rem;align-items:center;padding:.55rem;border-top:1px solid #e7e6e1}.category-row:first-child{border-top:0}.category-row input:not([type=checkbox]){min-height:2.25rem;padding:.4rem .5rem;border:1px solid #cccbc5;background:white;font-size:.94rem}.group{color:#777671;font-size:.86rem}.active{display:flex!important;flex-direction:row!important;align-items:center;gap:.35rem!important;margin:0!important;font-size:.88rem!important;white-space:nowrap}.active input{accent-color:var(--red)}.category-row>button{min-height:2.25rem;padding:0 .6rem;font-size:.84rem}.error,.success{padding:.8rem;border-left:3px solid var(--red);background:#f7e9e7;color:#7d2720;font-size:1rem}.success{border-color:#54875f;background:#e6eee7;color:#405d46}.empty{padding:1rem;color:#777;font-size:1rem}@media(max-width:850px){.new-category{grid-template-columns:1fr 1fr}.category-row{grid-template-columns:1fr 1fr}.group{grid-column:span 2}.category-row>button{justify-self:end}}@media(max-width:500px){.new-category{grid-template-columns:1fr}.legal-warning{flex-direction:column}.category-row{grid-template-columns:1fr}.group{grid-column:auto}}
</style>
