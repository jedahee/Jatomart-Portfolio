<script lang="ts">
	import type { ActionData } from './$types';
	let { form }: { form: ActionData } = $props();
</script>
<svelte:head><title>Recover access — JATOMART</title><meta name="robots" content="noindex,nofollow" /></svelte:head>
<main class="recovery">
	<a class="back" href="/admin/login"><img src="/icons/arrow-left.svg" alt="" width="18" height="18" class="icon-inline" /> Back to sign in</a>
	<section class="box"><span class="eyebrow">JATOMART / RECOVERY</span><h1 class="display">Recover<br />password</h1>
		{#if form?.success}<p class="feedback" role="status">If an account exists for that email, you will receive instructions to recover access.</p>{:else}
			<p>Enter the email of the admin account. The link is sent through the configured email provider.</p>
			{#if form?.error}<p class="error" role="alert">{form.error}</p>{/if}
			<form method="POST"><label for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" required maxlength="254" /><button class="button button--red" type="submit">Send instructions</button></form>
		{/if}
	</section>
</main>
<style>
	.recovery { position: relative; display: grid; min-height: 100vh; place-items: center; padding: 5.5rem 1rem 2rem; background: radial-gradient(ellipse at 70% 20%, #282725 0, transparent 40%), #111110; color: var(--paper); }
	.back { position: absolute; top: 2rem; left: var(--gutter); display: inline-flex; align-items: center; gap: .6rem; min-height: 2.75rem; color: #eceae5; font-size: 1rem; font-weight: 600; text-decoration: none; }
	.back img { filter: brightness(0) invert(1); }
	.box { width: min(100%, 460px); padding: clamp(1.6rem, 5vw, 3.2rem); border: 1px solid rgba(255,255,255,.18); background: rgba(15,15,14,.92); }
	.eyebrow { color: #d7d5cf; font-size: 1rem; letter-spacing: .16em; }
	.box h1 { margin: 1rem 0; font-size: clamp(3.2rem, 11vw, 4.6rem); line-height: .82; }
	.box > p { color: #e3e1dc; font-size: 1.02rem; line-height: 1.7; }
	form { display: flex; flex-direction: column; gap: .35rem; margin-top: 1.6rem; }
	label { margin-bottom: .35rem; color: #f0eeea; font-size: .98rem; font-weight: 700; }
	input { min-height: 3.35rem; padding: .85rem .9rem; border: 1px solid #6f6d67; background: #191918; color: white; font-size: 1rem; }
	.button { min-height: 3rem; margin-top: .6rem; border: 0; background: #d33b2d; color: white; font-size: .9rem; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; cursor: pointer; }
	.error, .feedback { padding: 1rem; border-left: 4px solid #d33b2d; background: rgba(211,59,45,.14); font-size: .98rem; line-height: 1.6; }
	.feedback { border-color: #54875f; background: rgba(84,135,95,.16); }
</style>
