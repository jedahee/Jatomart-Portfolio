<script lang="ts">
	import ProtectedProjectDetail from '#lib/components/ProtectedProjectDetail.svelte';
	import type { ActionData, PageData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();
</script>

<svelte:head>
	<title>{data.authorized && data.project ? `${data.project.title} — Private space` : 'Client access — JATOMART'}</title>
	<meta name="robots" content="noindex,nofollow,noarchive" />
	<meta name="referrer" content="no-referrer" />
</svelte:head>

{#if data.authorized && data.project}
	<ProtectedProjectDetail project={data.project} coverUrl={data.coverUrl} bodyHtml={data.bodyHtml} gallery={data.gallery} />
{:else}
	<main class="gate">
		<a class="back" href="/"><img src="/icons/arrow-left.svg" alt="" width="18" height="18" /> Back to portfolio</a>
		<div class="gate-box">
			<div class="lock" aria-hidden="true"><img src="/icons/lock.svg" alt="" width="26" height="26" /></div>
			<span class="eyebrow">JATOMART / SHARED SPACE</span>
			<h1 class="display">Restricted<br />access</h1>
			<p>Enter the password provided by the project owner to view this private presentation.</p>
			{#if form?.error}<div class="error" role="alert">{form.error}</div>{/if}
			<form method="POST">
				<label for="password">Access password</label>
				<input id="password" type="password" name="password" required minlength="1" maxlength="256" autocomplete="current-password" />
				<button class="button button--red" type="submit">View project <img class="icon-inline" src="/icons/arrow-up-right.svg" alt="" width="18" height="18" /></button>
			</form>
			<p class="security-note">This content is not public or indexed. Verification happens on the server.</p>
		</div>
	</main>
{/if}

<style>
	.back { display: inline-flex; align-items:center; gap:.7rem; min-height:2.75rem; margin-bottom: 3rem; color: #eceae5; font-size: 1rem; font-weight:600; text-decoration: none; }
	.back img,.icon-inline,.lock img{filter:brightness(0) invert(1)}
	h1 { margin: 1rem 0 0; font-size: clamp(4rem,10vw,8.5rem); line-height: .8; }
	.button { display: inline-flex; min-height: 3.2rem; align-items: center; gap:.6rem; padding: .8rem 1rem; border: 1px solid white; color: white; font-size: .96rem; font-weight:700; text-decoration: none; }
	.gate { position: relative; display: grid; min-height: 100vh; place-items: center; padding: 5.5rem 1rem 2rem; background: radial-gradient(ellipse at 70% 20%, #2d2c2a 0, transparent 42%), #111110; }
	.gate > .back { position: absolute; top: 2rem; left: var(--gutter); margin: 0; }
	.gate-box { width: min(100%, 500px); padding: clamp(1.6rem,5vw,3.2rem); border: 1px solid rgba(255,255,255,.18); background: rgba(15,15,14,.94); }
	.lock { display: grid; width: 3.6rem; height: 3.6rem; place-items: center; margin-bottom: 1.4rem; border: 1px solid rgba(255,255,255,.24); background:#191918; }
	.eyebrow { color: #d7d5cf; font-size: .9rem; }
	.gate h1 { margin: 1rem 0 1rem; font-size: clamp(3.8rem,10vw,5.4rem); }
	.gate-box > p { color: #e3e1dc; font-size: 1rem; line-height: 1.75; }
	form { display: flex; flex-direction: column; gap: .7rem; margin-top: 1.6rem; }
	form label { color: #f0eeea; font-size: .98rem; font-weight: 700; }
	input { min-height: 3.35rem; padding: .85rem .9rem; border: 1px solid #6f6d67; border-radius: 0; background: #191918; color: white; font-size:1rem; }
	.button--red { justify-content: center; margin-top: .5rem; border-color: var(--red); background: var(--red); font-weight: 700; cursor: pointer; }
	.error { margin-top: 1rem; padding: .9rem 1rem; border-left: 4px solid var(--red); background: rgba(211,59,45,.12); font-size: 1rem; line-height:1.7; }
	.security-note { margin: 1.4rem 0 0 !important; color: #cfcdc7 !important; font-size: .92rem !important; line-height:1.7; }
</style>
