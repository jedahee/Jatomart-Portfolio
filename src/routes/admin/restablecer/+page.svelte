<script lang="ts">
	import type { ActionData } from './$types';
	let { form }: { form: ActionData } = $props();
</script>
<svelte:head><title>Set a new password — JATOMART</title><meta name="robots" content="noindex,nofollow" /></svelte:head>
<main class="recovery"><section class="box"><span class="eyebrow">JATOMART / RECOVERY</span><h1 class="display">New<br />password</h1>
	{#if form?.success}<p class="success" role="status">Password updated. <a href="/admin/login">Sign in with the new password.</a></p>{:else}
		<p>Choose a long, unique password. A password manager is recommended.</p>
		{#if form?.error}<p class="error" role="alert">{form.error}</p>{/if}
		<form method="POST"><label for="password">New password</label><input id="password" type="password" name="password" required minlength="12" maxlength="256" autocomplete="new-password" /><label for="confirmation">Repeat the password</label><input id="confirmation" type="password" name="confirmation" required minlength="12" maxlength="256" autocomplete="new-password" /><button class="button button--red" type="submit">Save password</button></form>
	{/if}
</section></main>
<style>
	.recovery { position: relative; display: grid; min-height: 100vh; place-items: center; padding: 5.5rem 1rem 2rem; background: radial-gradient(ellipse at 70% 20%, #282725 0, transparent 40%), #111110; color: var(--paper); }
	.box { width: min(100%, 460px); padding: clamp(1.6rem, 5vw, 3.2rem); border: 1px solid rgba(255,255,255,.18); background: rgba(15,15,14,.92); }
	.eyebrow { color: #d7d5cf; font-size: 1rem; letter-spacing: .16em; }
	.box h1 { margin: 1rem 0; font-size: clamp(3.2rem, 11vw, 4.6rem); line-height: .82; }
	.box > p { color: #e3e1dc; font-size: 1.02rem; line-height: 1.7; }
	form { display: flex; flex-direction: column; gap: .35rem; margin-top: 1.6rem; }
	label { margin-bottom: .35rem; color: #f0eeea; font-size: .98rem; font-weight: 700; }
	input { min-height: 3.35rem; padding: .85rem .9rem; border: 1px solid #6f6d67; background: #191918; color: white; font-size: 1rem; }
	.button { min-height: 3rem; margin-top: .6rem; border: 0; background: #d33b2d; color: white; font-size: .9rem; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; cursor: pointer; }
	.error, .success { padding: 1rem; border-left: 4px solid #d33b2d; background: rgba(211,59,45,.14); font-size: .98rem; line-height: 1.6; }
	.success { border-color: #54875f; background: rgba(84,135,95,.16); color: #d5e0d5; }
	.success a { color: white; font-weight: 700; }
</style>
